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
  version: 1;
};

export type Settings = {
  sound: boolean;
  motion: "system" | "reduced";
  textSize: "normal" | "large";
  numerals: "latn" | "arab";
  narration: boolean;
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
  parentPinHash: null,
  activeProfileId: null,
  onboarded: false,
};
