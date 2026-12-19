import type { AgeGroup } from "@/content/schema";
import { uid } from "./id";
import type { Profile, ThemeKey } from "./types";

export function createProfile(input: { nickname: string; ageGroup: AgeGroup; avatar: string; theme?: ThemeKey; isGuest?: boolean }): Profile {
  return {
    id: uid(input.isGuest ? "guest" : "child"),
    nickname: sanitizeNickname(input.nickname) || "صديق غراس",
    ageGroup: input.ageGroup,
    avatar: input.avatar,
    theme: input.theme ?? "garden",
    isGuest: Boolean(input.isGuest),
    createdAt: Date.now(),
    points: 0,
    completed: {},
    daily: {},
    favorites: [],
    achievements: {},
    garden: { placed: [], water: 0, wateredAt: {}, timeOfDay: "auto", season: "auto" },
    quran: {},
    adhkarLearned: [],
    challengeLog: {},
    customChallenges: [],
    recent: [],
    topicStats: {},
    preferences: { difficulty: input.ageGroup === "seeds" ? "easy" : input.ageGroup === "buds" ? "easy" : "medium", dailyGoalMinutes: null },
    version: 1,
  };
}

/**
 * Nicknames are short, local-only labels. We strip markup-like characters and
 * control chars, and cap the length. React escapes output anyway; this keeps
 * stored data tidy and discourages entering real full names.
 */
export function sanitizeNickname(raw: string): string {
  return raw
    .replace(/[<>{}[\]\\/`"'=;]/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 20);
}

export function resetProgress(p: Profile): Profile {
  const fresh = createProfile({ nickname: p.nickname, ageGroup: p.ageGroup, avatar: p.avatar, theme: p.theme, isGuest: p.isGuest });
  return { ...fresh, id: p.id, createdAt: p.createdAt, customChallenges: p.customChallenges, preferences: p.preferences };
}
