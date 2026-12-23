import type { AgeGroup } from "@/content/schema";

export type ThemeKey = "garden" | "sky" | "sunset";

/**
 * A plant or legacy decoration in a plot.
 * - `stage`: growth stages completed. Missing means fully grown (gardens saved before seeds existed).
 * - `growingUntil`: set by rain; until then the plant is growing. When it passes, the plant gains a
 *   stage (or, when fully grown, its fruit ripens) and becomes thirsty again.
 * - `fruitReady`: ripe fruit waiting to be picked.
 */
export type PlacedItem = { uid: string; item: string; slot: number; stage?: number; growingUntil?: number; fruitReady?: boolean };

/** Fruit in the basket of good deeds, and what the child has given. Giving points are not learning points and not حسنات. */
export type GivingState = {
  basket: Record<string, number>;
  /** Giving points collected in total. */
  total: number;
  /** Giving points put into the current project so far. */
  progress: number;
  /** Project the child is collecting for. */
  current: string | null;
  built: string[];
  /** yyyy-mm-dd the well last gave its daily drop. */
  wellDay?: string;
};

export type GardenState = {
  placed: PlacedItem[];
  water: number;
  /** slot -> last watered timestamp (cosmetic only; plants never wilt) */
  wateredAt: Record<number, number>;
  timeOfDay: "auto" | "day" | "night";
  season: "auto" | "spring" | "summer" | "autumn" | "winter";
  giving?: GivingState;
  /** The farm's animals (dog, chickens). Optional so older profiles load unchanged. */
  farm?: FarmState;
};

/** Daily care for the farm animals. Animals never go hungry, sad or sick: care is only a happy extra. */
export type FarmState = {
  /** yyyy-mm-dd the dog last had its breakfast. */
  dogFedDay?: string;
  /** yyyy-mm-dd the chickens last had their grain. */
  chickensFedDay?: string;
  /** An egg is waiting in the coop to be collected into the basket. */
  eggReady?: boolean;
  /** Friendly pats given to the dog (just for fun). */
  dogPats?: number;
};

export type SurahProgress = {
  /** ayah numbers marked as memorised */
  memorized: number[];
  /** Leitner box 0..5 for spaced repetition */
  box: number;
  lastReviewed: number | null;
  dueAt: number | null;
  readComplete: boolean;
};

export type CustomChallenge = { id: string; title: string; createdAt: number; active: boolean };

export type FavoriteItem = { key: string; title: string; href: string };

export type RecentItem = { key: string; title: string; href: string; at: number };

/** Progress in one movement game (مدينة الألعاب الحركية). Game score is separate from learning points. */
export type AdventureProgress = {
  /** Index of the next stage to play (the furthest unlocked stage). */
  stage: number;
  /** Stage ids completed at least once. */
  completed: string[];
  bestScore: number;
  stageBest: Record<string, number>;
  tutorialDone: boolean;
  lastPlayedAt: number;
  /** Finished stage plays, replays included: each one adds a flower (حيّ الخير) or stars (سمائي). Game score, never XP. */
  plays?: number;
};

export type MasteryState = "introduced" | "practicing" | "independent" | "needs_revision" | "mastered";
/** Evidence for one educational objective, e.g. "prayer.fajr.count". */
export type MasteryRecord = {
  ok: number;
  wrong: number;
  assisted: number;
  independent: number;
  /** Distinct yyyy-mm-dd days with an independent success (last 5). */
  days: string[];
  wrongStreak: number;
  last: number;
  state: MasteryState;
};

export type Profile = {
  id: string;
  nickname: string;
  ageGroup: AgeGroup;
  avatar: string;
  theme: ThemeKey;
  isGuest: boolean;
  createdAt: number;
  points: number;
  /** activityKey -> first completion timestamp; the duplicate-reward ledger */
  completed: Record<string, number>;
  /** yyyy-mm-dd -> { count of activities, active seconds } */
  daily: Record<string, { count: number; seconds: number }>;
  favorites: FavoriteItem[];
  achievements: Record<string, number>;
  garden: GardenState;
  quran: Record<string, SurahProgress>;
  adhkarLearned: string[];
  /** yyyy-mm-dd -> completed challenge ids */
  challengeLog: Record<string, string[]>;
  customChallenges: CustomChallenge[];
  recent: RecentItem[];
  /** topic -> {correct, wrong} for strengths / revision hints */
  topicStats: Record<string, { correct: number; wrong: number }>;
  preferences: { difficulty: "easy" | "medium" | "hard"; dailyGoalMinutes: number | null };
  /** Movement games. Optional so profiles saved before the games existed load unchanged. */
  adventures?: Record<string, AdventureProgress>;
  mastery?: Record<string, MasteryRecord>;
  lastAdventure?: { gameId: string; at: number };
  version: 1;
};

export type Settings = {
  sound: boolean;
  motion: "system" | "reduced";
  textSize: "normal" | "large";
  numerals: "latn" | "arab";
  narration: boolean;
  /** Movement games: spoken Arabic instructions and short sound effects (on by default: the games are audio-first). */
  gameVoice?: boolean;
  gameEffects?: boolean;
  /** سباق الأخلاق only: a quiet daf rhythm (percussion, no instruments), off with one tap. */
  gameMusic?: boolean;
  parentPinHash: string | null;
  activeProfileId: string | null;
  onboarded: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  sound: false,
  motion: "system",
  textSize: "normal",
  numerals: "latn",
  narration: false,
  gameVoice: true,
  gameEffects: true,
  gameMusic: true,
  parentPinHash: null,
  activeProfileId: null,
  onboarded: false,
};
