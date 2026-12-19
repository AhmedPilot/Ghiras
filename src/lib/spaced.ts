/**
 * Gentle Leitner-style spaced repetition for Quran revision.
 * Intervals in days per box. Missing a review never removes progress.
 */
import { DAY_MS } from "./dates";
import type { SurahProgress } from "./types";

export const BOX_INTERVAL_DAYS = [0, 1, 2, 4, 7, 14];

export function emptySurahProgress(): SurahProgress {
  return { memorized: [], box: 0, lastReviewed: null, dueAt: null, readComplete: false };
}

export function review(progress: SurahProgress, remembered: boolean, now = Date.now()): SurahProgress {
  const box = remembered ? Math.min(progress.box + 1, BOX_INTERVAL_DAYS.length - 1) : Math.max(progress.box - 1, 0);
  return { ...progress, box, lastReviewed: now, dueAt: now + BOX_INTERVAL_DAYS[box] * DAY_MS };
}

export function isDue(progress: SurahProgress | undefined, now = Date.now()): boolean {
  if (!progress || progress.memorized.length === 0) return false;
  return progress.dueAt === null || progress.dueAt <= now;
}
