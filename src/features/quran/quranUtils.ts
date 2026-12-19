import { normalizeForSearch, splitWords } from "@/lib/arabic";
import type { QuranSurah } from "@/content/schema";

/** Jaccard similarity on normalised word sets (derived form, never displayed as Quran). */
export function similarity(a: string, b: string): number {
  const A = new Set(normalizeForSearch(a).split(" "));
  const B = new Set(normalizeForSearch(b).split(" "));
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter || 1);
}

export type SimilarPair = { ayah: number; other: { surah: number; surahName: string; ayah: number; text: string }; score: number };

export function findSimilarAyahs(surah: QuranSurah, all: QuranSurah[], threshold = 0.6): SimilarPair[] {
  const out: SimilarPair[] = [];
  for (const a of surah.ayahs) {
    if (splitWords(a.text).length < 2) continue;
    for (const s of all) {
      for (const b of s.ayahs) {
        if (s.number === surah.number && b.n === a.n) continue;
        const score = similarity(a.text, b.text);
        if (score >= threshold) out.push({ ayah: a.n, other: { surah: s.number, surahName: s.nameAr, ayah: b.n, text: b.text }, score });
      }
    }
  }
  return out.sort((x, y) => y.score - x.score).slice(0, 8);
}

/**
 * Missing-word exercise built from the original text: one display word is
 * hidden and must be chosen from the real word plus words from the same surah.
 * The words shown are exact substrings of the source text.
 */
export function buildMissingWord(surah: QuranSurah, ayahN: number, rand: () => number = Math.random) {
  const ayah = surah.ayahs.find((a) => a.n === ayahN);
  if (!ayah) return null;
  const words = splitWords(ayah.text);
  if (words.length < 2) return null;
  const idx = Math.floor(rand() * words.length);
  const answer = words[idx];
  const pool = Array.from(new Set(surah.ayahs.flatMap((a) => splitWords(a.text)))).filter((w) => w !== answer);
  const distractors: string[] = [];
  while (distractors.length < 2 && pool.length) {
    const w = pool.splice(Math.floor(rand() * pool.length), 1)[0];
    distractors.push(w);
  }
  return { words, idx, answer, options: [answer, ...distractors] };
}
