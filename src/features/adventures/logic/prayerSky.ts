/** رحلة الصلوات الخمس — stage plan and counting rules. The rak'ah counts come only from reviewed content. */
import type { PrayerSkyContent } from "@/content/schema";
import { makeRng } from "./rng";

export type SkyMode =
  | "guided"
  | "independent"
  | "mixed"
  | "quiz"
  | "order"
  | "day";
export type SkyStage = {
  id: string;
  index: number;
  mode: SkyMode;
  prayerId: string;
};

/**
 * 23 stages. A guided (5 prayers), B independent (5), C mixed revision (5, shuffled by seed), then the
 * day journey: Q islands quiz (5), O order of the day (2) and D one whole day from Fajr to Isha.
 * New stages are appended so saved progress keeps its meaning.
 */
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
    ...ids.map((p, i) => ({
      id: `q-${p}`,
      index: 15 + i,
      mode: "quiz" as const,
      prayerId: p,
    })),
    { id: "o-1", index: 20, mode: "order" as const, prayerId: ids[0] },
    { id: "o-2", index: 21, mode: "order" as const, prayerId: ids[0] },
    { id: "d-day", index: 22, mode: "day" as const, prayerId: ids[0] },
  ];
}

/** One stop of the island journey: the balloon flies into the island it chooses. */
export type IslandQuestion =
  | { kind: "count"; prayerId: string; options: number[]; answer: number }
  | { kind: "next"; afterId: string; options: string[]; answer: string };

/** Quiz: how many rak'ahs in this prayer, then in one other prayer. Options are the distinct counts in the content. */
export function quizQuestions(
  content: Pick<PrayerSkyContent, "prayers">,
  prayerId: string,
  seed = "ghiras-sky-quiz-v1",
): IslandQuestion[] {
  const rng = makeRng(`${seed}:${prayerId}`);
  const counts = [...new Set(content.prayers.map((p) => p.rakahs))];
  const other = rng.pick(
    content.prayers.filter((p) => p.id !== prayerId).map((p) => p.id),
  );
  return [prayerId, other].map((id) => ({
    kind: "count" as const,
    prayerId: id,
    options: rng.shuffle(counts),
    answer: rakahsOf(content, id),
  }));
}

/** Order of the day: after each prayer, which one comes next? The order is the reviewed content order. */
export function orderQuestions(
  content: Pick<PrayerSkyContent, "prayers">,
  choices: 2 | 3,
  seed = "ghiras-sky-order-v1",
): IslandQuestion[] {
  const ids = content.prayers.map((p) => p.id);
  const rng = makeRng(`${seed}:${choices}`);
  return ids.slice(0, -1).map((after, i) => {
    const answer = ids[i + 1];
    const wrong = rng
      .shuffle(ids.filter((x) => x !== answer && x !== after))
      .slice(0, choices - 1);
    return {
      kind: "next" as const,
      afterId: after,
      options: rng.shuffle([answer, ...wrong]),
      answer,
    };
  });
}

export const isRightIsland = (q: IslandQuestion, option: string | number) =>
  String(q.answer) === String(option);

/** سمائي: how bright each prayer's constellation is (0 not yet, 1 learned, 2 counted alone, 3 revised). */
export type AlbumStar = { prayerId: string; rakahs: number; level: 0 | 1 | 2 | 3 };
export function skyAlbum(
  prayers: { id: string; rakahs: number }[],
  completed: string[],
): { stars: AlbumStar[]; crescent: boolean } {
  const done = new Set(completed);
  const stars = prayers.map((p) => {
    const level: 0 | 1 | 2 | 3 = done.has(`c-${p.id}`)
      ? 3
      : done.has(`b-${p.id}`) || done.has(`q-${p.id}`)
        ? 2
        : done.has(`a-${p.id}`)
          ? 1
          : 0;
    return { prayerId: p.id, rakahs: p.rakahs, level };
  });
  // The crescent appears once every prayer was counted alone and the whole day was flown.
  return {
    stars,
    crescent: done.has("d-day") && stars.every((s) => s.level >= 2),
  };
}

/** Each finished flight adds two small stars to the night sky of the album (game score, never XP). */
export const albumSparkles = (plays: number) =>
  Math.max(0, Math.min(60, Math.floor(plays) * 2));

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
