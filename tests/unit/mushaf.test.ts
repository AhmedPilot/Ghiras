import { describe, expect, it } from "vitest";
import manifest from "../../content/ar/quran/mushaf/manifest.json";
import { clampPage, mushafSrc, pageFromHash, surahForPage, surahsStartingOn } from "@/features/quran/mushafPages";

const starts = manifest.surahStartPage as Record<string, number>;

describe("mushaf pages", () => {
  it("maps all 114 surahs to ascending pages", () => {
    const pages = Array.from({ length: 114 }, (_, i) => starts[String(i + 1)]);
    expect(pages.every((p) => p >= 1 && p <= manifest.source.pages)).toBe(true);
    expect(pages.every((p, i) => i === 0 || p >= pages[i - 1])).toBe(true);
    expect(starts["1"]).toBe(1);
    expect(starts["2"]).toBe(2);
  });
  it("finds the surah of a page and the surahs starting on it", () => {
    expect(surahForPage(1, starts)).toBe(1);
    expect(surahForPage(3, starts)).toBe(2);
    expect(surahForPage(manifest.source.pages, starts)).toBe(114);
    expect(surahsStartingOn(starts["114"], starts)).toContain(114);
  });
  it("reads and clamps page numbers", () => {
    expect(pageFromHash("#p=45", 569)).toBe(45);
    expect(pageFromHash("#45", 569)).toBe(45);
    expect(pageFromHash("#p=999", 569)).toBe(569);
    expect(pageFromHash("#p=0", 569)).toBe(1);
    expect(pageFromHash("#abc", 569)).toBeNull();
    expect(clampPage(Number.NaN, 569)).toBe(1);
    expect(mushafSrc(7)).toBe("/mushaf/007.webp");
  });
});
