import type { Dhikr } from "./schema";
export type ResolvedDhikr = Dhikr & { quranParts?: { label: string; ayahs: { n: number; text: string }[] }[] };
