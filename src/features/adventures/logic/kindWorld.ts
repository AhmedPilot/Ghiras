/**
 * حيّ الخير — the child's own neighbourhood for سباق الأخلاق. It is derived only from saved progress
 * (completed stage ids and the number of finished plays), so it needs no extra storage, survives
 * backups and can never disagree with the stage list.
 */
export type KindActivity = { id: string; buildsAr: string[] };
export type KindPiece = { activityId: string; level: 0 | 1 | 2 | 3 };
export type Companion = "cat" | "friend" | "bird";

export const MAX_FLOWERS = 30;

/** How far each kindness has built its corner of the neighbourhood (one level per completed stage of that kindness). */
export function kindPieces(
  activities: KindActivity[],
  completed: string[],
): KindPiece[] {
  const done = new Set(completed);
  return activities.map((a) => ({
    activityId: a.id,
    level: [1, 2, 3].filter((lv) => done.has(`${a.id}-${lv}`)).length as
      | 0
      | 1
      | 2
      | 3,
  }));
}

/** Friends the child has helped run along in later races and cheer. */
export function companions(pieces: KindPiece[]): Companion[] {
  const lv = (id: string) => pieces.find((p) => p.activityId === id)?.level ?? 0;
  const out: Companion[] = [];
  if (lv("water-cat") >= 1) out.push("cat");
  if (lv("help-books") >= 1) out.push("friend");
  if (lv("remove-obstacle") >= 2) out.push("bird");
  return out;
}

/** Each finished run, replays too, plants one flower, so every visit makes the neighbourhood a little prettier. */
export const flowerCount = (plays: number) =>
  Math.max(0, Math.min(MAX_FLOWERS, Math.floor(plays)));

/** What finishing `stageId` added, or null when it was already built (a replay only plants a flower). */
export function builtByStage(
  activities: KindActivity[],
  completedBefore: string[],
  stageId: string,
): { activityId: string; level: number; nameAr: string } | null {
  if (completedBefore.includes(stageId)) return null;
  const m = /^(.*)-([123])$/.exec(stageId);
  if (!m) return null;
  const act = activities.find((a) => a.id === m[1]);
  if (!act) return null;
  const level =
    kindPieces([act], [...completedBefore, stageId])[0]?.level ?? 0;
  return { activityId: act.id, level, nameAr: act.buildsAr[level - 1] ?? "" };
}

/** Levels 2 and 3 ask the child to choose the kind way to help before helping (first scene of the stage only). */
export const hasChoice = (level: number, part: number) =>
  level >= 1 && part === 0;
