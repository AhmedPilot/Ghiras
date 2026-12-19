import type { AgeGroup, Question } from "@/content/schema";
import { shuffle } from "@/lib/random";

export type PlayerAge = AgeGroup | "adult";
export type Player = { id: string; name: string; avatar: string; age: PlayerAge; team: 0 | 1 };
export type FamilyConfig = { players: Player[]; mode: "individual" | "team"; categories: Question["category"][]; rounds: number; timer: number | null };

const RANK = { easy: 0, medium: 1, hard: 2 } as const;

/** Age-adjusted question pool so younger children get fair, easier questions. */
export function poolFor(questions: Question[], age: PlayerAge, categories: Question["category"][]): Question[] {
  const inCat = questions.filter((q) => categories.includes(q.category));
  const maxDiff = age === "seeds" || age === "buds" ? 0 : age === "trees" ? 1 : 2;
  const minDiff = age === "adult" || age === "fruits" ? 1 : 0;
  let pool = inCat.filter((q) => RANK[q.difficulty] <= maxDiff && RANK[q.difficulty] >= minDiff && (age === "adult" || q.ageGroup.includes(age)));
  if (pool.length < 4) pool = inCat.filter((q) => RANK[q.difficulty] <= maxDiff);
  if (pool.length < 4) pool = inCat;
  return pool;
}

/** Extra thinking time for younger players. */
export function timerFor(base: number, age: PlayerAge) {
  return age === "seeds" ? base + 15 : age === "buds" ? base + 10 : base;
}

export function buildTurns(cfg: FamilyConfig, questions: Question[]) {
  const used = new Set<string>();
  const turns: { player: Player; question: Question & { order: number[] } }[] = [];
  for (let r = 0; r < cfg.rounds; r++) {
    for (const p of cfg.players) {
      const pool = shuffle(poolFor(questions, p.age, cfg.categories));
      const q = pool.find((x) => !used.has(x.id)) ?? pool[0];
      if (!q) continue;
      used.add(q.id);
      turns.push({ player: p, question: { ...q, order: shuffle(q.options.map((_, i) => i)) } });
    }
  }
  return turns;
}

export function scoreboard(cfg: FamilyConfig, scores: Record<string, number>) {
  if (cfg.mode === "team") {
    return [0, 1].map((t) => ({ id: `team-${t}`, name: t === 0 ? "الفريق الأخضر" : "الفريق الأزرق", score: cfg.players.filter((p) => p.team === t).reduce((a, p) => a + (scores[p.id] ?? 0), 0) })).sort((a, b) => b.score - a.score);
  }
  return cfg.players.map((p) => ({ id: p.id, name: p.name, score: scores[p.id] ?? 0 })).sort((a, b) => b.score - a.score);
}
