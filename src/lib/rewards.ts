import { REWARDS, WATER_BY_KIND, WATER_PER_ACTIVITY, type RewardKind, type RewardScope } from "@/config/rewards";
import { todayKey } from "./dates";
import type { Profile } from "./types";

export type AwardInput = {
  /** stable activity identifier, e.g. "story:adam", "game:memory-cards:easy" */
  key: string;
  kind: RewardKind;
  scope?: RewardScope;
  /** stats counter to increment on first completion */
  stat?: "lessons" | "stories" | "games" | "scenarios" | "quran" | "challenges" | "quizzes";
  now?: Date;
};

export type AwardResult = { profile: Profile; awarded: boolean; points: number; ledgerKey: string };

/** Builds the duplicate-prevention ledger key for an activity. */
export function ledgerKey(key: string, scope: RewardScope, now: Date = new Date()) {
  return scope === "daily" ? `${key}@${todayKey(now)}` : key;
}

/**
 * Pure reward function. Points are awarded only once per ledger key, so
 * refreshing a page or replaying a finished activity cannot farm points.
 */
export function applyAward(profile: Profile, input: AwardInput): AwardResult {
  const scope = input.scope ?? "once";
  const now = input.now ?? new Date();
  const lk = ledgerKey(input.key, scope, now);
  if (profile.completed[lk]) return { profile, awarded: false, points: 0, ledgerKey: lk };

  const points = REWARDS[input.kind];
  const day = todayKey(now);
  const daily = { ...profile.daily, [day]: { count: (profile.daily[day]?.count ?? 0) + 1, seconds: profile.daily[day]?.seconds ?? 0 } };
  const next: Profile = {
    ...profile,
    points: profile.points + points,
    completed: { ...profile.completed, [lk]: now.getTime() },
    daily,
    garden: { ...profile.garden, water: profile.garden.water + (WATER_BY_KIND[input.kind] ?? WATER_PER_ACTIVITY) },
  };
  return { profile: next, awarded: true, points, ledgerKey: lk };
}

/** Counts distinct first-time completions by prefix (e.g. "story:"). Daily-scoped keys count once per base key. */
export function countCompleted(profile: Profile, prefix: string): number {
  const base = new Set<string>();
  for (const k of Object.keys(profile.completed)) if (k.startsWith(prefix)) base.add(k.split("@")[0]);
  return base.size;
}

export function isCompleted(profile: Profile | null | undefined, key: string): boolean {
  if (!profile) return false;
  return Object.keys(profile.completed).some((k) => k === key || k.startsWith(`${key}@`));
}

export function recordTopicResult(profile: Profile, topic: string, correct: boolean): Profile {
  const cur = profile.topicStats[topic] ?? { correct: 0, wrong: 0 };
  return {
    ...profile,
    topicStats: { ...profile.topicStats, [topic]: { correct: cur.correct + (correct ? 1 : 0), wrong: cur.wrong + (correct ? 0 : 1) } },
  };
}
