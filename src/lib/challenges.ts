import type { AgeGroup, ChallengeTemplate } from "@/content/schema";
import { todayKey } from "./dates";

/** FNV-1a string hash → deterministic seed. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Mulberry32 deterministic PRNG. */
export function seededRandom(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(arr: readonly T[], seed: number): T[] {
  const rand = seededRandom(seed);
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Picks today's challenges with local deterministic logic:
 * 3 scored educational activities (distinct activity types) + 1 optional
 * offline real-world activity. Same profile + same day ⇒ same list.
 */
export function dailyChallenges(templates: ChallengeTemplate[], ageGroup: AgeGroup, profileId: string, date: Date = new Date()) {
  const day = todayKey(date);
  const seed = hashString(`${day}|${profileId}`);
  const eligible = templates.filter((t) => t.ageGroup.includes(ageGroup));
  const scored: ChallengeTemplate[] = [];
  const seen = new Set<string>();
  for (const t of seededShuffle(eligible.filter((t) => t.kind === "scored"), seed)) {
    if (seen.has(t.activity)) continue;
    seen.add(t.activity);
    scored.push(t);
    if (scored.length === 3) break;
  }
  const offline = seededShuffle(eligible.filter((t) => t.kind === "offline"), seed + 7).slice(0, 1);
  return { day, scored, offline };
}
