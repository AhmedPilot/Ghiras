import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { isPublishable } from "../../scripts/content/build-content";
import { QuestionSchema, QuranSurahSchema, ReviewMetaSchema } from "@/content/schema";

const ROOT = path.resolve(__dirname, "../..");
const read = (rel: string) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith(".json") ? [path.join(dir, d.name)] : []));
}

function reviewed(value: unknown, out: Record<string, unknown>[] = []) {
  if (Array.isArray(value)) value.forEach((v) => reviewed(v, out));
  else if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    if ("reviewStatus" in o && "religious" in o) out.push(o);
    Object.values(o).forEach((v) => reviewed(v, out));
  }
  return out;
}

describe("publication gate", () => {
  it.each([
    [true, "verified", "production", true],
    [true, "pending_review", "production", false],
    [true, "draft", "production", false],
    [true, "rejected", "production", false],
    [false, "pending_review", "production", true],
    [false, "rejected", "production", false],
    [true, "draft", "preview", true],
    [true, "rejected", "preview", false],
  ] as const)("religious=%s status=%s mode=%s → %s", (religious, reviewStatus, mode, expected) => {
    expect(isPublishable({ religious, reviewStatus }, mode)).toBe(expected);
  });
});

describe("content honesty", () => {
  const items = walk(path.join(ROOT, "content/ar")).flatMap((f) => reviewed(JSON.parse(readFileSync(f, "utf8"))));

  it("has review metadata on every tracked item", () => {
    expect(items.length).toBeGreaterThan(100);
    for (const it of items) expect(ReviewMetaSchema.safeParse(it).success, JSON.stringify(it).slice(0, 120)).toBe(true);
  });

  it("never claims verification without a human reviewer and date", () => {
    for (const it of items) {
      if (it.reviewStatus === "verified") {
        expect(it.reviewedBy).toBeTruthy();
        expect(it.reviewedAt).toBeTruthy();
      } else {
        expect(it.reviewedBy ?? null).toBeNull();
      }
    }
  });

  it("verified items always carry a named human sign-off", () => {
    // Verified items come from a named human contributor (the review workbook) or a named reviewer with a date.
    const verified = items.filter((i) => i.reviewStatus === "verified");
    for (const it of verified) {
      expect(it.contributor || it.reviewedBy, String(it.id)).toBeTruthy();
      expect(String(it.reviewedAt ?? ""), String(it.id)).toMatch(/^\d{4}-\d{2}-\d{2}/);
    }
    expect(read("content/ar/quran/manifest.json").humanVerification.status).not.toBe("verified");
  });

  it("never calls learning points حسنات in content or UI strings", () => {
    const ui = readFileSync(path.join(ROOT, "src/i18n/ar.ts"), "utf8");
    expect(ui).not.toMatch(/حسنات/);
    for (const f of ["content/ar/achievements/achievements.json", "content/ar/challenges/templates.json"]) expect(readFileSync(path.join(ROOT, f), "utf8")).not.toMatch(/حسنات/);
  });
});

describe("question bank", () => {
  const qs = read("content/ar/quizzes/questions.json") as unknown[];
  it("has at least 100 valid questions with unique ids and valid answers", () => {
    expect(qs.length).toBeGreaterThanOrEqual(100);
    const parsed = qs.map((q) => QuestionSchema.parse(q));
    expect(new Set(parsed.map((q) => q.id)).size).toBe(parsed.length);
    for (const q of parsed) {
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(q.options.length);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
});

describe("Quran data integrity", () => {
  it("passes the byte-for-byte verification against the pinned source", () => {
    const out = execFileSync("npx", ["tsx", "scripts/quran/verify-quran.ts"], { cwd: ROOT, encoding: "utf8" });
    expect(out).toMatch(/OK|verified|passed/i);
  }, 60_000);

  it("surah files match the schema, counts and order", () => {
    const index = read("content/ar/quran/index.json") as { number: number; ayahCount: number; available: boolean }[];
    expect(index).toHaveLength(114);
    expect(index.reduce((a, s) => a + s.ayahCount, 0)).toBe(6236);
    for (const s of index.filter((x) => x.available)) {
      const surah = QuranSurahSchema.parse(read(`content/ar/quran/surahs/${String(s.number).padStart(3, "0")}.json`));
      expect(surah.ayahs).toHaveLength(s.ayahCount);
      surah.ayahs.forEach((a, i) => expect(a.n).toBe(i + 1));
    }
  });
});
