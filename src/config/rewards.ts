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
  /** Movement games: a newly, independently completed learning objective. */
  adventureObjective: 10,
  /** Movement games: first completion of a stage. */
  adventureStage: 20,
  /** Movement games: first completion of every stage of a game. */
  adventureGame: 50,
} as const;

export type RewardKind = keyof typeof REWARDS;

/** Each awarded activity also gives one "watering can" for the garden. */
export const WATER_PER_ACTIVITY = 1;

/** Garden water per reward kind where it differs from WATER_PER_ACTIVITY (objectives water nothing; a whole game waters more). */
export const WATER_BY_KIND: Partial<Record<keyof typeof REWARDS, number>> = { adventureObjective: 0, adventureGame: 3 };

/** Game score inside a movement game (never learning points). */
export const GAME_SCORE = { interaction: 10, stage: 100 } as const;

/**
 * How often the same activity may award points.
 * - "once": e.g. finishing a story or lesson for the first time.
 * - "daily": repeatable games/quizzes reward at most once per day (per game + difficulty).
 */
export type RewardScope = "once" | "daily";
