/**
 * The ONLY entry point UI code may use to read educational content.
 * Everything here comes from src/generated, which the build script produces
 * after validation and the publication gate.
 */
import achievementsJson from "@/generated/achievements.json";
import challengesJson from "@/generated/challenges.json";
import quranIndexJson from "@/generated/quran-index.json";
import quranSourceJson from "@/generated/quran-source.json";
import mushafJson from "@/generated/mushaf.json";
import { CONTENT_MODE } from "@/generated/mode";
import type { Achievement, AgeGroup, ChallengeTemplate, QuranIndexEntry, ReviewStatus } from "./schema";

export { CONTENT_MODE };
export const isPreview = CONTENT_MODE === "preview";

export const achievements = achievementsJson as Achievement[];
export const challengeTemplates = challengesJson as ChallengeTemplate[];
export const quranIndex = quranIndexJson as QuranIndexEntry[];
/**
 * Mushaf page images (public/mushaf/NNN.webp, named by the Madinah page number), present only when
 * published. The site carries pages firstPage..lastPage; firstPageSurah continues onto the first page.
 */
export const mushaf = mushafJson as {
  published: boolean;
  pages: number;
  firstPage: number;
  lastPage: number;
  firstPageSurah: number;
  pageSize: number[];
  title?: string;
  riwaya?: string;
  humanVerification?: { status: string; reviewedBy?: string; reviewedAt?: string };
  surahStartPage: Record<string, number>;
};
export const quranSource = quranSourceJson as {
  id: string;
  package: string;
  packageVersion: string;
  name: string;
  compiler: string;
  license: string;
  url: string;
  upstreamUrl: string;
  riwaya: string;
  published: boolean;
  humanVerification: { status: string; note: string; reviewedBy: string | null; reviewedAt: string | null };
};

export function forAge<T extends { ageGroup: AgeGroup[] }>(items: T[], age: AgeGroup | null | undefined): T[] {
  if (!age) return items;
  return items.filter((i) => i.ageGroup.includes(age));
}

export function needsReviewBadge(item: { reviewStatus?: ReviewStatus; religious?: boolean }): boolean {
  return item.reviewStatus !== "verified";
}
