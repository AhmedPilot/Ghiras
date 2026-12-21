/**
 * Movement-game progress, learning mastery and rewards. Pure functions over a Profile, so the
 * same code runs in the store's atomic IndexedDB transaction and in unit tests.
 *
 * - Game score: per game, best kept (never learning points).
 * - Learning points (XP): the existing ledger (`applyAward`), so every reward has a unique key
 *   per profile and can never be paid twice (double taps, refreshes, replays, two tabs).
 * - Mastery: evidence per objective; assisted success never counts as independent.
 */
import { todayKey } from "@/lib/dates";
import { applyAward } from "@/lib/rewards";
import type { AdventureProgress, MasteryRecord, Profile } from "@/lib/types";

export const REWARD_VERSION = "v1";

export const rewardKey = {
  objective: (objectiveId: string) =>
    `adv:obj:${objectiveId}:${REWARD_VERSION}`,
  stage: (gameId: string, stageId: string) =>
    `adv:${gameId}:stage:${stageId}:${REWARD_VERSION}`,
  game: (gameId: string) => `adv:${gameId}:complete:${REWARD_VERSION}`,
};

export const emptyProgress = (): AdventureProgress => ({
  stage: 0,
  completed: [],
  bestScore: 0,
  stageBest: {},
  tutorialDone: false,
  lastPlayedAt: 0,
});
export const progressOf = (
  p: Profile | null | undefined,
  gameId: string,
): AdventureProgress => p?.adventures?.[gameId] ?? emptyProgress();

export type ObjectiveResult = "success" | "assisted" | "wrong";

export function nextMastery(
  cur: MasteryRecord | undefined,
  result: ObjectiveResult,
  now: Date,
): MasteryRecord {
  const r: MasteryRecord = cur
    ? { ...cur, days: [...cur.days] }
    : {
        ok: 0,
        wrong: 0,
        assisted: 0,
        independent: 0,
        days: [],
        wrongStreak: 0,
        last: 0,
        state: "introduced",
      };
  r.last = now.getTime();
  if (result === "wrong") {
    r.wrong++;
    r.wrongStreak++;
    if (
      (r.state === "independent" || r.state === "mastered") &&
      r.wrongStreak >= 3
    )
      r.state = "needs_revision";
    return r;
  }
  r.ok++;
  r.wrongStreak = 0;
  if (result === "assisted") {
    r.assisted++;
    if (r.state === "introduced") r.state = "practicing";
    return r;
  }
  r.independent++;
  const day = todayKey(now);
  if (!r.days.includes(day)) r.days = [...r.days, day].slice(-5);
  const accuracy = r.ok / Math.max(1, r.ok + r.wrong);
  // Mastery needs independent success on at least two separate days.
  r.state = r.days.length >= 2 && accuracy >= 0.7 ? "mastered" : "independent";
  return r;
}

export type Reward = {
  key: string;
  kind: "adventureObjective" | "adventureStage" | "adventureGame";
  points: number;
};

function award(
  profile: Profile,
  kind: Reward["kind"],
  key: string,
  now: Date,
  out: Reward[],
): Profile {
  const r = applyAward(profile, { key, kind, scope: "once", now });
  if (r.awarded) out.push({ key, kind, points: r.points });
  return r.profile;
}

function touch(
  profile: Profile,
  gameId: string,
  now: Date,
  fn: (g: AdventureProgress) => AdventureProgress,
): Profile {
  const g = fn(progressOf(profile, gameId));
  return {
    ...profile,
    adventures: {
      ...(profile.adventures ?? {}),
      [gameId]: { ...g, lastPlayedAt: now.getTime() },
    },
    lastAdventure: { gameId, at: now.getTime() },
  };
}

/** One learning event inside a game, e.g. collecting flower 17 (quran.parts.sequence.17). Saved immediately. */
export function applyObjective(
  profile: Profile,
  input: {
    gameId: string;
    objectiveId: string;
    result: ObjectiveResult;
    now?: Date;
  },
): { profile: Profile; rewards: Reward[] } {
  const now = input.now ?? new Date();
  const before = profile.mastery?.[input.objectiveId];
  const rec = nextMastery(before, input.result, now);
  let next: Profile = touch(
    {
      ...profile,
      mastery: { ...(profile.mastery ?? {}), [input.objectiveId]: rec },
    },
    input.gameId,
    now,
    (g) => g,
  );
  const rewards: Reward[] = [];
  if (input.result === "success")
    next = award(
      next,
      "adventureObjective",
      rewardKey.objective(input.objectiveId),
      now,
      rewards,
    );
  return { profile: next, rewards };
}

/** A finished stage: unlock the next, keep the best score, pay first-completion rewards once. */
export function applyStageComplete(
  profile: Profile,
  input: {
    gameId: string;
    stageId: string;
    stageIndex: number;
    totalStages: number;
    score: number;
    now?: Date;
  },
): { profile: Profile; rewards: Reward[]; gameFinished: boolean } {
  const now = input.now ?? new Date();
  const rewards: Reward[] = [];
  let next = touch(profile, input.gameId, now, (g) => ({
    ...g,
    plays: (g.plays ?? 0) + 1,
    completed: g.completed.includes(input.stageId)
      ? g.completed
      : [...g.completed, input.stageId],
    stage: Math.min(
      input.totalStages - 1,
      Math.max(g.stage, input.stageIndex + 1),
    ),
    bestScore: Math.max(g.bestScore, input.score),
    stageBest: {
      ...g.stageBest,
      [input.stageId]: Math.max(g.stageBest[input.stageId] ?? 0, input.score),
    },
  }));
  next = award(
    next,
    "adventureStage",
    rewardKey.stage(input.gameId, input.stageId),
    now,
    rewards,
  );
  const gameFinished =
    progressOf(next, input.gameId).completed.length >= input.totalStages;
  if (gameFinished)
    next = award(
      next,
      "adventureGame",
      rewardKey.game(input.gameId),
      now,
      rewards,
    );
  return { profile: next, rewards, gameFinished };
}

export function markTutorialDone(
  profile: Profile,
  gameId: string,
  now = new Date(),
): Profile {
  return touch(profile, gameId, now, (g) => ({ ...g, tutorialDone: true }));
}

/** Share of stages completed, 0..1. */
export const completion = (g: AdventureProgress, total: number) =>
  Math.min(1, g.completed.length / Math.max(1, total));

/** Objectives that need gentle extra practice (struggling or needs revision), most recent first. */
export function needsPractice(
  profile: Profile | null | undefined,
  prefix: string,
): string[] {
  return Object.entries(profile?.mastery ?? {})
    .filter(
      ([id, m]) =>
        id.startsWith(prefix) &&
        (m.state === "needs_revision" || m.wrong > m.ok),
    )
    .sort((a, b) => b[1].last - a[1].last)
    .map(([id]) => id);
}
