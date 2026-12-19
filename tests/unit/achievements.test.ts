import { describe, expect, it } from "vitest";
import data from "../../content/ar/achievements/achievements.json";
import { AchievementSchema } from "@/content/schema";
import { evaluateAchievements, metricFor } from "@/lib/achievements";
import { createProfile } from "@/lib/profile";
import { applyAward } from "@/lib/rewards";

const all = data.map((a) => AchievementSchema.parse(a));

describe("achievements", () => {
  it("unlocks first-step after one activity, exactly once", () => {
    const p = applyAward(createProfile({ nickname: "a", ageGroup: "trees", avatar: "sun" }), { key: "lesson:x", kind: "lesson" }).profile;
    const r1 = evaluateAchievements(p, all);
    expect(r1.unlocked.map((a) => a.id)).toContain("first-step");
    const r2 = evaluateAchievements(r1.profile, all);
    expect(r2.unlocked).toHaveLength(0);
  });

  it("counts active days in the last week", () => {
    const now = new Date(2026, 2, 10, 12);
    const p = { ...createProfile({ nickname: "a", ageGroup: "trees", avatar: "sun" }), daily: { "2026-03-10": { count: 1, seconds: 0 }, "2026-03-08": { count: 2, seconds: 0 }, "2026-02-01": { count: 1, seconds: 0 } } };
    expect(metricFor(p, "activeDaysInWeek", now)).toBe(2);
  });

  it("never describes achievements as worship rewards", () => {
    for (const a of data) expect(`${a.title} ${a.description}`).not.toMatch(/حسنات|حسنة|ثواب|أجر/);
  });
});
