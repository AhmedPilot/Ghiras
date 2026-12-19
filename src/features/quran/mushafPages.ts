/** Page helpers for the Mushaf viewer. Pure, so they are unit-tested. Pages use the Madinah numbering. */

export type PageRange = { first: number; last: number };

export function clampPage(n: number, { first, last }: PageRange) {
  if (!Number.isFinite(n)) return first;
  return Math.min(Math.max(first, Math.round(n)), Math.max(first, last));
}

/** Reads "#p=580" (also accepts "#580"). */
export function pageFromHash(hash: string, range: PageRange): number | null {
  const m = /^#(?:p=)?(\d{1,4})$/.exec(hash.trim());
  return m ? clampPage(Number(m[1]), range) : null;
}

/** The surah a page belongs to: the last surah that starts on or before it, else the one continuing onto the first page. */
export function surahForPage(page: number, starts: Record<string, number>, continuing: number): number {
  let current = continuing;
  for (let n = 1; n <= 114; n++) {
    const p = starts[String(n)];
    if (p !== undefined && p <= page) current = n;
  }
  return current;
}

/** Surahs that start on this page (a page can hold the start of several short surahs). */
export function surahsStartingOn(page: number, starts: Record<string, number>): number[] {
  return Object.entries(starts)
    .filter(([, p]) => p === page)
    .map(([n]) => Number(n))
    .sort((a, b) => a - b);
}

/** Surahs a reader can jump to: the one continuing onto the first page, then every one that starts in the range. */
export function surahsInRange(starts: Record<string, number>, continuing: number, first: number): { surah: number; page: number }[] {
  const list = Object.entries(starts).map(([n, page]) => ({ surah: Number(n), page }));
  if (!(String(continuing) in starts)) list.push({ surah: continuing, page: first });
  return list.sort((a, b) => a.surah - b.surah);
}

export const mushafSrc = (page: number) => `/mushaf/${String(page).padStart(3, "0")}.webp`;
