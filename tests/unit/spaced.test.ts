import { describe, expect, it } from "vitest";
import { DAY_MS } from "@/lib/dates";
import { BOX_INTERVAL_DAYS, emptySurahProgress, isDue, review } from "@/lib/spaced";

describe("spaced repetition", () => {
  it("moves up a box when remembered and schedules the next review", () => {
    const p = review({ ...emptySurahProgress(), memorized: [1] }, true, 0);
    expect(p.box).toBe(1);
    expect(p.dueAt).toBe(BOX_INTERVAL_DAYS[1] * DAY_MS);
  });
  it("moves down gently and never below box 0, never deleting memorized ayahs", () => {
    const p = review({ ...emptySurahProgress(), memorized: [1, 2], box: 0 }, false, 0);
    expect(p.box).toBe(0);
    expect(p.memorized).toEqual([1, 2]);
  });
  it("caps at the last box", () => {
    let p = { ...emptySurahProgress(), memorized: [1] };
    for (let i = 0; i < 20; i++) p = review(p, true, 0);
    expect(p.box).toBe(BOX_INTERVAL_DAYS.length - 1);
  });
  it("is due only when something is memorized and the time has come", () => {
    expect(isDue(undefined)).toBe(false);
    expect(isDue(emptySurahProgress())).toBe(false);
    const p = review({ ...emptySurahProgress(), memorized: [1] }, true, 0);
    expect(isDue(p, DAY_MS - 1)).toBe(false);
    expect(isDue(p, DAY_MS)).toBe(true);
  });
});
