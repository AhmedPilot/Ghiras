import { describe, expect, it } from "vitest";
import questions from "../../content/ar/quizzes/questions.json";
import { QuestionSchema } from "@/content/schema";
import { buildTurns, poolFor, scoreboard, timerFor, type FamilyConfig } from "@/features/family/familyLogic";

const qs = questions.map((q) => QuestionSchema.parse(q));
const cats = [...new Set(qs.map((q) => q.category))];
const players = [
  { id: "p1", name: "أب", avatar: "sun", age: "adult" as const, team: 0 as const },
  { id: "p2", name: "صغير", avatar: "moon", age: "seeds" as const, team: 1 as const },
  { id: "p3", name: "كبير", avatar: "fish", age: "fruits" as const, team: 0 as const },
];

describe("family challenge", () => {
  it("gives younger players easy questions only", () => {
    const pool = poolFor(qs, "seeds", cats);
    expect(pool.length).toBeGreaterThanOrEqual(4);
    expect(pool.every((q) => q.difficulty === "easy")).toBe(true);
  });

  it("gives younger players more time", () => {
    expect(timerFor(20, "seeds")).toBe(35);
    expect(timerFor(20, "buds")).toBe(30);
    expect(timerFor(20, "adult")).toBe(20);
  });

  it("builds one turn per player per round with no repeated questions", () => {
    const cfg: FamilyConfig = { players, mode: "individual", categories: cats, rounds: 3, timer: null };
    const turns = buildTurns(cfg, qs);
    expect(turns).toHaveLength(9);
    expect(new Set(turns.map((t) => t.question.id)).size).toBe(9);
    for (const t of turns) expect([...t.question.order].sort()).toEqual(t.question.options.map((_, i) => i));
  });

  it("ranks individuals and teams", () => {
    const ind = scoreboard({ players, mode: "individual", categories: cats, rounds: 1, timer: null }, { p1: 1, p2: 3, p3: 2 });
    expect(ind.map((r) => r.id)).toEqual(["p2", "p3", "p1"]);
    const team = scoreboard({ players, mode: "team", categories: cats, rounds: 1, timer: null }, { p1: 1, p2: 3, p3: 1 });
    expect(team[0]).toMatchObject({ id: "team-1", score: 3 });
  });
});
