/**
 * Central, configurable learning-point rules.
 * Points represent EDUCATIONAL PROGRESS ONLY. They are never called حسنات,
 * never represent divine reward, and are never assigned to acts of worship.
 */
export const REWARDS = {
  lesson: 10,
  story: 20,
  quiz: 15,
  game: 10,
  challenge: 25,
  milestone: 30,
} as const;

export type RewardKind = keyof typeof REWARDS;

/** Each awarded activity also gives one "watering can" for the garden. */
export const WATER_PER_ACTIVITY = 1;

/**
 * How often the same activity may award points.
 * - "once": e.g. finishing a story or lesson for the first time.
 * - "daily": repeatable games/quizzes reward at most once per day (per game + difficulty).
 */
export type RewardScope = "once" | "daily";
