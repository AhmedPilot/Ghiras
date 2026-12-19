import { describe, expect, it } from "vitest";
import { REWARDS } from "@/config/rewards";
import { createProfile } from "@/lib/profile";
import { applyAward, countCompleted, isCompleted, ledgerKey, recordTopicResult } from "@/lib/rewards";

const kid = () => createProfile({ nickname: "سارة", ageGroup: "trees", avatar: "sun" });
const day1 = new Date(2026, 0, 10, 9);
const day1Later = new Date(2026, 0, 10, 20);
const day2 = new Date(2026, 0, 11, 9);

describe("reward rules", () => {
  it("uses the configured point values from the spec", () => {
    expect(REWARDS).toEqual({ lesson: 10, story: 20, quiz: 15, game: 10, challenge: 25, milestone: 30, adventureObjective: 10, adventureStage: 20, adventureGame: 50 });
  });

  it("awards points, water and daily count on first completion", () => {
    const r = applyAward(kid(), { key: "story:adam", kind: "story", now: day1 });
    expect(r.awarded).toBe(true);
    expect(r.points).toBe(20);
    expect(r.profile.points).toBe(20);
    expect(r.profile.garden.water).toBe(1);
    expect(r.profile.daily["2026-01-10"].count).toBe(1);
  });

  it("never awards the same once-scoped activity twice (refresh / replay)", () => {
    const a = applyAward(kid(), { key: "story:adam", kind: "story", now: day1 });
    const b = applyAward(a.profile, { key: "story:adam", kind: "story", now: day2 });
    expect(b.awarded).toBe(false);
    expect(b.points).toBe(0);
    expect(b.profile).toBe(a.profile);
    expect(b.profile.points).toBe(20);
  });

  it("daily-scoped games reward once per day and again the next day", () => {
    const k = { key: "game:memory-cards:easy", kind: "game" as const, scope: "daily" as const };
    const a = applyAward(kid(), { ...k, now: day1 });
    const b = applyAward(a.profile, { ...k, now: day1Later });
    const c = applyAward(b.profile, { ...k, now: day2 });
    expect([a.awarded, b.awarded, c.awarded]).toEqual([true, false, true]);
    expect(c.profile.points).toBe(20);
    expect(countCompleted(c.profile, "game:")).toBe(1);
  });

  it("builds ledger keys per scope", () => {
    expect(ledgerKey("x", "once", day1)).toBe("x");
    expect(ledgerKey("x", "daily", day1)).toBe("x@2026-01-10");
  });

  it("isCompleted matches both plain and daily keys and handles no profile", () => {
    const p = applyAward(kid(), { key: "game:a:easy", kind: "game", scope: "daily", now: day1 }).profile;
    expect(isCompleted(p, "game:a:easy")).toBe(true);
    expect(isCompleted(p, "game:b:easy")).toBe(false);
    expect(isCompleted(null, "game:a:easy")).toBe(false);
  });

  it("does not mutate the input profile", () => {
    const p = kid();
    const snapshot = JSON.stringify(p);
    applyAward(p, { key: "lesson:x", kind: "lesson", now: day1 });
    expect(JSON.stringify(p)).toBe(snapshot);
  });

  it("records topic results for the parent report", () => {
    let p = recordTopicResult(kid(), "prayer", true);
    p = recordTopicResult(p, "prayer", false);
    expect(p.topicStats.prayer).toEqual({ correct: 1, wrong: 1 });
  });
});
