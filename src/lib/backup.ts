/**
 * Progress export / import. Imported files are untrusted: they are size-limited,
 * parsed as JSON (never evaluated), validated with Zod, and string fields are
 * length-capped. Nothing from a backup is ever rendered as HTML.
 */
import { z } from "zod";
import { AGE_GROUPS } from "@/content/schema";
import { sanitizeNickname } from "./profile";
import type { Profile } from "./types";

export const BACKUP_FORMAT = "ghiras-backup";
export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;

const str = (max: number) => z.string().max(max);
const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const num = z.number().finite().nonnegative();

const ProfileBackupSchema = z.object({
  id: str(64).regex(/^[a-z]+_[a-z0-9]+$/i),
  nickname: str(40),
  ageGroup: z.enum(AGE_GROUPS),
  avatar: str(24),
  theme: z.enum(["garden", "sky", "sunset"]),
  isGuest: z.boolean(),
  createdAt: num,
  points: num.max(10_000_000),
  completed: z.record(str(160), num),
  daily: z.record(dateKey, z.object({ count: num, seconds: num })),
  favorites: z.array(z.object({ key: str(160), title: str(120), href: str(200).regex(/^\/[a-z0-9\-/]*$/i) })).max(500),
  achievements: z.record(str(64), num),
  garden: z.object({
    placed: z.array(z.object({ uid: str(64), item: str(40), slot: z.number().int().min(0).max(200), stage: z.number().int().min(0).max(20).optional(), growingUntil: num.optional(), fruitReady: z.boolean().optional() })).max(200),
    water: num.max(100000),
    wateredAt: z.record(z.string().regex(/^\d+$/), num),
    timeOfDay: z.enum(["auto", "day", "night"]),
    season: z.enum(["auto", "spring", "summer", "autumn", "winter"]),
    giving: z
      .object({
        basket: z.record(str(40), num.max(1_000_000)),
        total: num.max(10_000_000),
        progress: num.max(10_000_000),
        current: str(40).nullable(),
        built: z.array(str(40)).max(50),
        wellDay: dateKey.optional(),
      })
      .optional(),
    farm: z
      .object({
        dogFedDay: dateKey.optional(),
        chickensFedDay: dateKey.optional(),
        eggReady: z.boolean().optional(),
        dogPats: num.max(10_000_000).optional(),
      })
      .optional(),
  }),
  quran: z.record(
    z.string().regex(/^\d{1,3}$/),
    z.object({
      memorized: z.array(z.number().int().positive().max(286)).max(286),
      box: z.number().int().min(0).max(5),
      lastReviewed: num.nullable(),
      dueAt: num.nullable(),
      readComplete: z.boolean(),
    }),
  ),
  adhkarLearned: z.array(str(64)).max(500),
  challengeLog: z.record(dateKey, z.array(str(64)).max(50)),
  customChallenges: z.array(z.object({ id: str(64), title: str(120), createdAt: num, active: z.boolean() })).max(50),
  recent: z.array(z.object({ key: str(160), title: str(120), href: str(200).regex(/^\/[a-z0-9\-/]*$/i), at: num })).max(50),
  topicStats: z.record(str(40), z.object({ correct: num, wrong: num })),
  preferences: z.object({ difficulty: z.enum(["easy", "medium", "hard"]), dailyGoalMinutes: z.number().int().min(5).max(120).nullable() }),
  adventures: z
    .record(
      str(40),
      z.object({ stage: z.number().int().min(0).max(40), completed: z.array(str(40)).max(40), bestScore: num, stageBest: z.record(str(40), num), tutorialDone: z.boolean(), lastPlayedAt: num, plays: num.optional() }),
    )
    .optional(),
  mastery: z
    .record(
      str(80),
      z.object({
        ok: num,
        wrong: num,
        assisted: num,
        independent: num,
        days: z.array(dateKey).max(5),
        wrongStreak: num,
        last: num,
        state: z.enum(["introduced", "practicing", "independent", "needs_revision", "mastered"]),
      }),
    )
    .optional(),
  lastAdventure: z.object({ gameId: str(40), at: num }).optional(),
  version: z.literal(1),
});

export const BackupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string().max(40),
  profiles: z.array(ProfileBackupSchema).max(20),
});

export type Backup = z.infer<typeof BackupSchema>;

export function createBackup(profiles: Profile[]): Backup {
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), profiles };
}

export type ImportResult = { ok: true; profiles: Profile[] } | { ok: false; error: "too_large" | "not_json" | "invalid" };

export function parseBackup(text: string): ImportResult {
  if (new Blob([text]).size > MAX_BACKUP_BYTES) return { ok: false, error: "too_large" };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "not_json" };
  }
  const parsed = BackupSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const profiles = parsed.data.profiles.map((p) => ({ ...p, nickname: sanitizeNickname(p.nickname) || "صديق غراس" }) as Profile);
  return { ok: true, profiles };
}
