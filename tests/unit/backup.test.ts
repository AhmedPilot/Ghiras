import { describe, expect, it } from "vitest";
import { createBackup, MAX_BACKUP_BYTES, parseBackup } from "@/lib/backup";
import { createProfile } from "@/lib/profile";
import { applyAward } from "@/lib/rewards";

const p = applyAward(createProfile({ nickname: "مريم", ageGroup: "fruits", avatar: "moon" }), { key: "story:nuh", kind: "story" }).profile;

describe("backup export / import", () => {
  it("round-trips a valid backup", () => {
    const text = JSON.stringify(createBackup([p]));
    const r = parseBackup(text);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.profiles[0].points).toBe(20);
      expect(r.profiles[0].nickname).toBe("مريم");
    }
  });

  it("rejects non-JSON", () => {
    expect(parseBackup("{not json")).toEqual({ ok: false, error: "not_json" });
  });

  it("rejects files over the size limit", () => {
    expect(parseBackup("x".repeat(MAX_BACKUP_BYTES + 1))).toEqual({ ok: false, error: "too_large" });
  });

  it.each([
    ["wrong format", { format: "other", version: 1, exportedAt: "", profiles: [] }],
    ["wrong version", { format: "ghiras-backup", version: 99, exportedAt: "", profiles: [] }],
    ["negative points", { ...createBackup([{ ...p, points: -5 }]) }],
    ["javascript: href", { ...createBackup([{ ...p, favorites: [{ key: "k", title: "t", href: "javascript:alert(1)" }] }]) }],
    ["bad id", { ...createBackup([{ ...p, id: "<script>" }]) }],
    ["missing field", { ...createBackup([{ ...p, garden: undefined as never }]) }],
    ["array root", []],
  ])("rejects corrupted backup: %s", (_label, data) => {
    expect(parseBackup(JSON.stringify(data))).toEqual({ ok: false, error: "invalid" });
  });

  it("sanitizes nicknames on import", () => {
    const r = parseBackup(JSON.stringify(createBackup([{ ...p, nickname: "<b>علي</b>" }])));
    expect(r.ok && r.profiles[0].nickname).toBe("bعليb");
  });

  it("ignores prototype-pollution keys", () => {
    const text = JSON.stringify(createBackup([p])).replace('"format"', '"__proto__":{"polluted":true},"format"');
    parseBackup(text);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});
