import { describe, expect, it } from "vitest";
import manifest from "../../content/ar/quran/mushaf/manifest.json";
import { clampPage, mushafSrc, pageFromHash, surahForPage, surahsInRange, surahsStartingOn } from "@/features/quran/mushafPages";

const starts = manifest.surahStartPage as Record<string, number>;
const { firstPage, lastPage, firstPageSurah } = manifest.source;
const range = { first: firstPage, last: lastPage };

describe("mushaf pages", () => {
  it("covers pages 561-604 and maps surahs 67-114 to ascending pages in range", () => {
    expect([firstPage, lastPage, manifest.source.pages]).toEqual([561, 604, 44]);
    const surahs = Array.from({ length: 114 - firstPageSurah }, (_, i) => firstPageSurah + 1 + i);
    const pages = surahs.map((n) => starts[String(n)]);
    expect(pages.every((p) => p >= firstPage && p <= lastPage)).toBe(true);
    expect(pages.every((p, i) => i === 0 || p >= pages[i - 1])).toBe(true);
    // Spot checks read off the page banners: الملك, النبأ and the last three surahs.
    expect(starts["67"]).toBe(562);
    expect(starts["78"]).toBe(582);
    expect([starts["112"], starts["113"], starts["114"]]).toEqual([604, 604, 604]);
  });
  it("finds the surah of a page and the surahs starting on it", () => {
    expect(surahForPage(561, starts, firstPageSurah)).toBe(66);
    expect(surahForPage(563, starts, firstPageSurah)).toBe(67);
    expect(surahForPage(604, starts, firstPageSurah)).toBe(114);
    expect(surahsStartingOn(561, starts)).toEqual([]);
    expect(surahsStartingOn(601, starts)).toEqual([103, 104, 105]);
    const list = surahsInRange(starts, firstPageSurah, firstPage);
    expect(list[0]).toEqual({ surah: 66, page: 561 });
    expect(list).toHaveLength(49);
  });
  it("reads and clamps page numbers to the range", () => {
    expect(pageFromHash("#p=580", range)).toBe(580);
    expect(pageFromHash("#580", range)).toBe(580);
    expect(pageFromHash("#p=999", range)).toBe(604);
    expect(pageFromHash("#p=1", range)).toBe(561);
    expect(pageFromHash("#abc", range)).toBeNull();
    expect(clampPage(Number.NaN, range)).toBe(561);
    expect(mushafSrc(582)).toBe("/mushaf/582.webp");
  });
});
