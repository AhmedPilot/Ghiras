import type { ChallengeTemplate } from "@/content/schema";
import { todayKey } from "@/lib/dates";
import type { Profile } from "@/lib/types";

const PREFIX: Record<ChallengeTemplate["activity"], string[]> = {
  quran: ["quran:"],
  story: ["story:"],
  quiz: ["game:knowledge-race", "quiz:"],
  akhlaq: ["akhlaq:"],
  adhkar: ["dhikr:"],
  game: ["game:"],
  lesson: ["lesson:"],
  family: ["game:family-challenge"],
  kindness: [],
};

/** A scored challenge is "ready" when a matching educational activity was completed today. */
export function activityDoneToday(profile: Profile | null, c: ChallengeTemplate, now = new Date()): boolean {
  if (!profile) return false;
  const day = todayKey(now);
  return Object.entries(profile.completed).some(([k, ts]) => PREFIX[c.activity].some((p) => k.startsWith(p)) && todayKey(new Date(ts)) === day);
}
