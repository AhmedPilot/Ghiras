import { describe, expect, it } from "vitest";
import templates from "../../content/ar/challenges/templates.json";
import { ChallengeTemplateSchema } from "@/content/schema";
import { dailyChallenges, hashString, seededRandom, seededShuffle } from "@/lib/challenges";

const all = templates.map((t) => ChallengeTemplateSchema.parse(t));

describe("daily challenges", () => {
  it("is deterministic for the same profile and day", () => {
    const d = new Date(2026, 4, 3, 8);
    const a = dailyChallenges(all, "trees", "child_x", d);
    const b = dailyChallenges(all, "trees", "child_x", new Date(2026, 4, 3, 22));
    expect(a.scored.map((t) => t.id)).toEqual(b.scored.map((t) => t.id));
    expect(a.offline.map((t) => t.id)).toEqual(b.offline.map((t) => t.id));
  });

  it("gives 3 scored challenges of distinct activity types and 1 offline", () => {
    for (const age of ["seeds", "buds", "trees", "fruits"] as const) {
      const r = dailyChallenges(all, age, "child_y", new Date(2026, 4, 3));
      expect(r.scored).toHaveLength(3);
      expect(new Set(r.scored.map((t) => t.activity)).size).toBe(3);
      expect(r.offline.length).toBeLessThanOrEqual(1);
      expect(r.scored.every((t) => t.kind === "scored" && t.ageGroup.includes(age))).toBe(true);
    }
  });

  it("varies across days", () => {
    const ids = new Set<string>();
    for (let i = 1; i <= 10; i++) ids.add(dailyChallenges(all, "trees", "child_z", new Date(2026, 5, i)).scored.map((t) => t.id).join());
    expect(ids.size).toBeGreaterThan(1);
  });

  it("seeded helpers are stable", () => {
    expect(hashString("abc")).toBe(hashString("abc"));
    expect(hashString("abc")).not.toBe(hashString("abd"));
    const r1 = seededRandom(42), r2 = seededRandom(42);
    expect([r1(), r1()]).toEqual([r2(), r2()]);
    const s = seededShuffle([1, 2, 3, 4, 5], 9);
    expect([...s].sort()).toEqual([1, 2, 3, 4, 5]);
  });
});
