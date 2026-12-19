"use client";
/**
 * Global app state (Zustand) with write-through persistence to IndexedDB.
 */
import { create } from "zustand";
import { levelForPoints } from "@/config/garden";
import { achievements } from "@/content";
import type { Achievement, AgeGroup } from "@/content/schema";
import { evaluateAchievements } from "@/lib/achievements";
import { getDb } from "@/lib/db";
import { todayKey } from "@/lib/dates";
import { createProfile, resetProgress } from "@/lib/profile";
import { applyAward, recordTopicResult, type AwardInput } from "@/lib/rewards";
import { DEFAULT_SETTINGS, type FavoriteItem, type Profile, type RecentItem, type Settings, type ThemeKey } from "@/lib/types";

export type Celebration = { id: number; points: number; achievements: Achievement[]; message?: string; levelUp?: string };

type State = {
  ready: boolean;
  storageError: boolean;
  settings: Settings;
  profiles: Profile[];
  celebration: Celebration | null;
};

type Actions = {
  init: () => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  addProfile: (input: { nickname: string; ageGroup: AgeGroup; avatar: string; theme?: ThemeKey; isGuest?: boolean }) => Promise<Profile>;
  setActive: (id: string | null) => Promise<void>;
  updateProfile: (id: string, fn: (p: Profile) => Profile) => Promise<Profile | null>;
  /**
   * Reads the profile fresh from IndexedDB inside a transaction, applies fn and writes it back, so two
   * tabs cannot overwrite each other's rewards. Resolves to null if the write failed (nothing is shown as earned).
   */
  updateProfileAtomic: <R>(id: string, fn: (p: Profile) => { profile: Profile; result: R }) => Promise<{ profile: Profile; result: R } | null>;
  deleteProfile: (id: string) => Promise<void>;
  resetProfile: (id: string) => Promise<void>;
  replaceAll: (profiles: Profile[]) => Promise<void>;
  wipeAll: () => Promise<void>;
  /** Awards points with duplicate prevention; returns true if new points were given. */
  award: (input: AwardInput & { title?: string; href?: string; silent?: boolean }) => Promise<boolean>;
  recordAnswer: (topic: string, correct: boolean) => Promise<void>;
  /** Records a completion in the ledger without awarding points (e.g. learning a dhikr). */
  track: (key: string) => Promise<void>;
  addRecent: (item: Omit<RecentItem, "at">) => Promise<void>;
  toggleFavorite: (item: FavoriteItem) => Promise<void>;
  addActiveSeconds: (seconds: number) => Promise<void>;
  dismissCelebration: () => void;
};

let celebrationSeq = 0;

export const useApp = create<State & Actions>((set, get) => {
  async function persistProfile(p: Profile) {
    try {
      await getDb().profiles.put(p);
      announce(p.id);
    } catch {
      set({ storageError: true });
    }
  }
  async function persistSettings(s: Settings) {
    try {
      await getDb().settings.put({ key: "settings", value: s });
    } catch {
      set({ storageError: true });
    }
  }
  const active = () => {
    const { profiles, settings } = get();
    return profiles.find((p) => p.id === settings.activeProfileId) ?? null;
  };

  return {
    ready: false,
    storageError: false,
    settings: DEFAULT_SETTINGS,
    profiles: [],
    celebration: null,

    init: async () => {
      if (get().ready) return;
      try {
        const db = getDb();
        const [profiles, row] = await Promise.all([db.profiles.orderBy("createdAt").toArray(), db.settings.get("settings")]);
        const settings = { ...DEFAULT_SETTINGS, ...(row?.value ?? {}) };
        if (settings.activeProfileId && !profiles.some((p) => p.id === settings.activeProfileId)) settings.activeProfileId = null;
        set({ profiles, settings, ready: true });
        listenForOtherTabs(async (id) => {
          const fresh = await getDb().profiles.get(id);
          if (fresh) set({ profiles: get().profiles.some((p) => p.id === id) ? get().profiles.map((p) => (p.id === id ? fresh : p)) : [...get().profiles, fresh] });
        });
      } catch {
        set({ ready: true, storageError: true });
      }
    },

    updateSettings: async (patch) => {
      const settings = { ...get().settings, ...patch };
      set({ settings });
      await persistSettings(settings);
    },

    addProfile: async (input) => {
      const p = createProfile(input);
      set({ profiles: [...get().profiles, p] });
      await persistProfile(p);
      await get().updateSettings({ activeProfileId: p.id, onboarded: true });
      return p;
    },

    setActive: async (id) => {
      await get().updateSettings({ activeProfileId: id });
    },

    updateProfile: async (id, fn) => {
      const cur = get().profiles.find((p) => p.id === id);
      if (!cur) return null;
      const next = fn(cur);
      set({ profiles: get().profiles.map((p) => (p.id === id ? next : p)) });
      await persistProfile(next);
      return next;
    },

    updateProfileAtomic: async (id, fn) => {
      const db = getDb();
      try {
        const out = await db.transaction("rw", db.profiles, async () => {
          const fresh = (await db.profiles.get(id)) ?? get().profiles.find((p) => p.id === id);
          if (!fresh) return null;
          const r = fn(fresh);
          await db.profiles.put(r.profile);
          return r;
        });
        if (!out) return null;
        set({ profiles: get().profiles.map((p) => (p.id === id ? out.profile : p)) });
        announce(id);
        return out;
      } catch {
        set({ storageError: true });
        return null;
      }
    },

    deleteProfile: async (id) => {
      set({ profiles: get().profiles.filter((p) => p.id !== id) });
      try {
        const db = getDb();
        await db.profiles.delete(id);
        await db.checkpoints.where("profileId").equals(id).delete();
      } catch {
        set({ storageError: true });
      }
      if (get().settings.activeProfileId === id) await get().updateSettings({ activeProfileId: null });
    },

    resetProfile: async (id) => {
      await get().updateProfile(id, resetProgress);
      try {
        await getDb().checkpoints.where("profileId").equals(id).delete();
      } catch {
        /* nothing to clear */
      }
    },

    replaceAll: async (profiles) => {
      const db = getDb();
      await db.transaction("rw", db.profiles, async () => {
        await db.profiles.clear();
        await db.profiles.bulkPut(profiles);
      });
      set({ profiles });
      const activeId = get().settings.activeProfileId;
      if (!profiles.some((p) => p.id === activeId)) await get().updateSettings({ activeProfileId: profiles[0]?.id ?? null });
    },

    wipeAll: async () => {
      const db = getDb();
      await db.transaction("rw", db.profiles, db.settings, db.checkpoints, async () => {
        await db.profiles.clear();
        await db.settings.clear();
        await db.checkpoints.clear();
      });
      set({ profiles: [], settings: DEFAULT_SETTINGS });
    },

    award: async ({ title, href, silent, ...input }) => {
      const p = active();
      if (!p) return false;
      const result = applyAward(p, input);
      let next = result.profile;
      if (result.awarded && input.stat) {
        // stats are derived from the ledger; nothing else to do
      }
      if (title && href) next = withRecent(next, { key: input.key, title, href });
      const evald = evaluateAchievements(next, achievements);
      next = evald.profile;
      await get().updateProfile(p.id, () => next);
      if (!silent && (result.awarded || evald.unlocked.length)) {
        const before = levelForPoints(p.points);
        const after = levelForPoints(next.points);
        set({ celebration: { id: ++celebrationSeq, points: result.points, achievements: evald.unlocked, levelUp: after.level > before.level ? after.name : undefined } });
      }
      return result.awarded;
    },

    track: async (key) => {
      const p = active();
      if (!p || p.completed[key]) return;
      await get().updateProfile(p.id, (x) => ({ ...x, completed: { ...x.completed, [key]: Date.now() } }));
    },

    recordAnswer: async (topic, correct) => {
      const p = active();
      if (!p) return;
      await get().updateProfile(p.id, (x) => recordTopicResult(x, topic, correct));
    },

    addRecent: async (item) => {
      const p = active();
      if (!p) return;
      await get().updateProfile(p.id, (x) => withRecent(x, item));
    },

    toggleFavorite: async (item) => {
      const p = active();
      if (!p) return;
      await get().updateProfile(p.id, (x) => ({
        ...x,
        favorites: x.favorites.some((f) => f.key === item.key) ? x.favorites.filter((f) => f.key !== item.key) : [item, ...x.favorites],
      }));
    },

    addActiveSeconds: async (seconds) => {
      const p = active();
      if (!p || seconds <= 0) return;
      const day = todayKey();
      await get().updateProfile(p.id, (x) => ({
        ...x,
        daily: { ...x.daily, [day]: { count: x.daily[day]?.count ?? 0, seconds: (x.daily[day]?.seconds ?? 0) + Math.min(seconds, 120) } },
      }));
    },

    dismissCelebration: () => set({ celebration: null }),
  };
});

/* Other open tabs reload a profile when this tab saves it (so rewards and games never go stale). */
let channel: BroadcastChannel | null = null;
function getChannel() {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return null;
  channel ??= new BroadcastChannel("ghiras-profiles");
  return channel;
}
function announce(id: string) {
  getChannel()?.postMessage({ type: "profile", id });
}
function listenForOtherTabs(onProfile: (id: string) => void) {
  const ch = getChannel();
  if (ch) ch.onmessage = (e: MessageEvent<{ type: string; id: string }>) => e.data?.type === "profile" && onProfile(e.data.id);
}

function withRecent(p: Profile, item: Omit<RecentItem, "at">): Profile {
  const recent = [{ ...item, at: Date.now() }, ...p.recent.filter((r) => r.key !== item.key)].slice(0, 12);
  return { ...p, recent };
}

/** Selector: the active profile (or null). */
export function useActiveProfile(): Profile | null {
  return useApp((s) => s.profiles.find((p) => p.id === s.settings.activeProfileId) ?? null);
}
