import type { AgeGroup, DivineName, JourneyStop, MemoryPair, MissingWord, Question, SeerahFact, Sequence, SpotMistake, WhoAmI } from "@/content/schema";

export type Difficulty = "easy" | "medium" | "hard";

export type GamesData = {
  whoami: WhoAmI[];
  spotMistake: SpotMistake[];
  sequences: Sequence[];
  memory: MemoryPair[];
  missingWord: MissingWord[];
  journey: JourneyStop[];
  names: DivineName[];
  seerah: SeerahFact[];
};

export type GameProps<T> = {
  data: T;
  difficulty: Difficulty;
  ageGroup: AgeGroup;
  onComplete: (score: number, total: number) => void;
};

/** Filters by age and difficulty, relaxing filters when too few items remain. */
export function pickItems<T extends { ageGroup: AgeGroup[]; difficulty: Difficulty }>(items: T[], age: AgeGroup, difficulty: Difficulty, min = 3): T[] {
  const rank = { easy: 0, medium: 1, hard: 2 };
  const byAge = items.filter((i) => i.ageGroup.includes(age));
  const base = byAge.length >= min ? byAge : items;
  const byDiff = base.filter((i) => rank[i.difficulty] <= rank[difficulty]);
  return byDiff.length >= min ? byDiff : base;
}
