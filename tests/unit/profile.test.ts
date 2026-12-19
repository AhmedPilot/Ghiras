import { describe, expect, it } from "vitest";
import { createProfile, resetProgress, sanitizeNickname } from "@/lib/profile";
import { applyAward } from "@/lib/rewards";

describe("profiles", () => {
  it("sanitizes nicknames", () => {
    expect(sanitizeNickname("  <img src=x onerror=1>  ")).toBe("img srcx onerror1");
    expect(sanitizeNickname("a\u0000b")).toBe("ab");
    expect(sanitizeNickname("x".repeat(50))).toHaveLength(20);
    expect(sanitizeNickname("  نور   الهدى ")).toBe("نور الهدى");
  });

  it("falls back to a friendly default nickname", () => {
    expect(createProfile({ nickname: "<>", ageGroup: "seeds", avatar: "sun" }).nickname).toBe("صديق غراس");
  });

  it("creates guest and child ids and age-based difficulty", () => {
    expect(createProfile({ nickname: "a", ageGroup: "seeds", avatar: "sun", isGuest: true }).id).toMatch(/^guest_/);
    const c = createProfile({ nickname: "a", ageGroup: "fruits", avatar: "sun" });
    expect(c.id).toMatch(/^child_/);
    expect(c.preferences.difficulty).toBe("medium");
  });

  it("reset keeps identity but clears progress", () => {
    const p = applyAward(createProfile({ nickname: "ليلى", ageGroup: "buds", avatar: "sun" }), { key: "story:a", kind: "story" }).profile;
    const r = resetProgress(p);
    expect(r.id).toBe(p.id);
    expect(r.nickname).toBe("ليلى");
    expect(r.points).toBe(0);
    expect(r.completed).toEqual({});
  });
});
