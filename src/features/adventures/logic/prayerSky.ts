/** رحلة الصلوات الخمس — stage plan and counting rules. The rak'ah counts come only from reviewed content. */
import type { PrayerSkyContent } from "@/content/schema";
import { makeRng } from "./rng";

export type SkyMode = "guided" | "independent" | "mixed";
export type SkyStage = {
  id: string;
  index: number;
  mode: SkyMode;
  prayerId: string;
};

/** 15 stages: A guided (5 prayers), B independent (5), C mixed revision (5, order shuffled by seed). */
export function skyStages(
  content: Pick<PrayerSkyContent, "prayers">,
  seed = "ghiras-sky-v1",
): SkyStage[] {
  const ids = content.prayers.map((p) => p.id);
  const mixed = makeRng(seed).shuffle(ids);
  return [
    ...ids.map((p, i) => ({
      id: `a-${p}`,
      index: i,
      mode: "guided" as const,
      prayerId: p,
    })),
    ...ids.map((p, i) => ({
      id: `b-${p}`,
      index: 5 + i,
      mode: "independent" as const,
      prayerId: p,
    })),
    ...mixed.map((p, i) => ({
      id: `c-${p}`,
      index: 10 + i,
      mode: "mixed" as const,
      prayerId: p,
    })),
  ];
}

export function rakahsOf(
  content: Pick<PrayerSkyContent, "prayers">,
  prayerId: string,
): number {
  const p = content.prayers.find((x) => x.id === prayerId);
  if (!p) throw new Error(`unknown prayer ${prayerId}`);
  return p.rakahs;
}

/** Collecting stops at the required count: extra stars are not taken. */
export function collectStar(
  collected: number,
  required: number,
): { collected: number; accepted: boolean; complete: boolean } {
  if (collected >= required)
    return { collected, accepted: false, complete: true };
  const n = collected + 1;
  return { collected: n, accepted: true, complete: n === required };
}

/** Star positions ahead of the balloon (x across a scrolling sky, y within a safe band). Never fewer than required. */
export function starField(seed: string, required: number, extra: number) {
  const rng = makeRng(seed);
  const stars: { id: number; x: number; y: number }[] = [];
  for (let i = 0; i < required + extra; i++)
    stars.push({
      id: i,
      x: 420 + i * 260 + rng.int(-40, 40),
      y: rng.int(140, 560),
    });
  return stars;
}
