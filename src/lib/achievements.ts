import type { Achievement } from "@/content/schema";
import { countCompleted } from "./rewards";
import { grownCount } from "@/features/garden/gardenLogic";
import type { Profile } from "./types";

export function metricFor(profile: Profile, type: Achievement["rule"]["type"], now: Date = new Date()): number {
  switch (type) {
    case "activities":
      return Object.keys(profile.completed).length;
    case "stories":
      return countCompleted(profile, "story:");
    case "games":
      return countCompleted(profile, "game:");
    case "scenarios":
      return countCompleted(profile, "akhlaq:");
    case "lessons":
      return countCompleted(profile, "lesson:");
    case "quran":
      return countCompleted(profile, "quran:read:");
    case "points":
      return profile.points;
    case "gardenItems":
      return grownCount(profile);
    case "challenges":
      return Object.values(profile.challengeLog).reduce((a, ids) => a + ids.length, 0);
    case "activeDaysInWeek": {
      let n = 0;
      for (let i = 0; i < 7; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        if ((profile.daily[k]?.count ?? 0) > 0) n++;
      }
      return n;
    }
  }
}

/** Returns the profile with newly unlocked achievements and their ids. */
export function evaluateAchievements(profile: Profile, all: Achievement[], now: Date = new Date()): { profile: Profile; unlocked: Achievement[] } {
  const unlocked = all.filter((a) => !profile.achievements[a.id] && metricFor(profile, a.rule.type, now) >= a.rule.threshold);
  if (!unlocked.length) return { profile, unlocked };
  const achievements = { ...profile.achievements };
  for (const a of unlocked) achievements[a.id] = now.getTime();
  return { profile: { ...profile, achievements }, unlocked };
}
