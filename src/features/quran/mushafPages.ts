/** Page helpers for the Mushaf viewer. Pure, so they are unit-tested. */

export function clampPage(n: number, pages: number) {
  if (!Number.isFinite(n)) return 1;
  return Math.min(Math.max(1, Math.round(n)), Math.max(1, pages));
}

/** Reads "#p=45" (also accepts "#45"). */
export function pageFromHash(hash: string, pages: number): number | null {
  const m = /^#(?:p=)?(\d{1,4})$/.exec(hash.trim());
  return m ? clampPage(Number(m[1]), pages) : null;
}

/** The surah a page belongs to: the last surah that starts on or before it. */
export function surahForPage(page: number, starts: Record<string, number>): number {
  let current = 1;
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

export const mushafSrc = (page: number) => `/mushaf/${String(page).padStart(3, "0")}.webp`;
