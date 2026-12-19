/**
 * Derived Arabic representations for search and exercises ONLY.
 * These never replace the original Quranic text for display.
 */
const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g;

export function stripDiacritics(s: string): string {
  return s.replace(DIACRITICS, "").replace(/\u0640/g, "");
}

export function normalizeForSearch(s: string): string {
  return stripDiacritics(s)
    .replace(/[\u0671\u0622\u0623\u0625]/g, "ا")
    .replace(/\u0649/g, "ي")
    .replace(/\u0629/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

/** Splits an ayah into display words exactly as written in the source (no text changes). */
export function splitWords(ayah: string): string[] {
  return ayah.split(/\s+/).filter(Boolean);
}
