/**
 * سباق الأخلاق — lane runner rules. Segments come from a seed; every segment is checked so that at
 * least one lane is always passable and every kindness interaction can be reached.
 */
import { makeRng } from "./rng";

export const LANES = 3;
export type ObstacleKind = "box" | "rope" | "puddle";
/** box: jump over; rope (bunting): slide under; puddle: change lane or jump. All harmless; a bump only slows down. */
export type Segment = {
  at: number;
  obstacles: { lane: number; kind: ObstacleKind }[];
};
export type Interaction = {
  at: number;
  lane: number;
  activityId: string;
  part: number;
};
export type RunnerStage = {
  id: string;
  activityId: string;
  level: number;
  length: number;
  speed: number;
  segments: Segment[];
  interactions: Interaction[];
  /** قلوب الخير to run through: game score only, never on an obstacle's lane nearby. */
  hearts: { at: number; lane: number }[];
};

/** Brisker since 2026-12-23 (owner request); the world still stops calmly at every kindness. */
const LEVEL = [
  { length: 2000, speed: 230, gap: 380, parts: 1, density: 0 },
  { length: 2800, speed: 260, gap: 330, parts: 2, density: 1 },
  { length: 3600, speed: 290, gap: 290, parts: 3, density: 2 },
];

export function buildRunnerStage(
  activityId: string,
  level: number,
  seed = "ghiras-runner-v1",
): RunnerStage {
  const cfg = LEVEL[level];
  const rng = makeRng(`${seed}:${activityId}:${level}`);
  const interactions: Interaction[] = [];
  for (let p = 0; p < cfg.parts; p++)
    interactions.push({
      at: Math.round(((p + 1) * cfg.length) / (cfg.parts + 1)),
      lane: rng.int(0, LANES - 1),
      activityId,
      part: p,
    });
  const segments: Segment[] = [];
  for (let at = 500; at < cfg.length - 150; at += cfg.gap) {
    // Keep clear space around kindness interactions so the child can stop and help calmly.
    if (interactions.some((i) => Math.abs(i.at - at) < 220)) continue;
    const kinds: ObstacleKind[] = ["box", "rope", "puddle"];
    const count = Math.min(
      LANES - 1,
      1 +
        (cfg.density > 0 && rng.next() < 0.5 ? 1 : 0) +
        (cfg.density > 1 && rng.next() < 0.3 ? 1 : 0),
    );
    const lanes = rng.shuffle([0, 1, 2]).slice(0, count);
    segments.push({
      at,
      obstacles: lanes.map((lane) => ({ lane, kind: rng.pick(kinds) })),
    });
  }
  // Hearts in short trails on a lane that is free around them.
  const hearts: { at: number; lane: number }[] = [];
  for (let at = 320; at < cfg.length - 120; at += 150) {
    if (interactions.some((i) => Math.abs(i.at - at) < 200)) continue;
    const blocked = new Set(
      segments
        .filter((seg) => Math.abs(seg.at - at) < 90)
        .flatMap((seg) => seg.obstacles.map((o) => o.lane)),
    );
    const free = [0, 1, 2].filter((l) => !blocked.has(l));
    if (!free.length || rng.next() < 0.25) continue;
    hearts.push({ at, lane: rng.pick(free) });
  }
  return {
    id: `${activityId}-${level + 1}`,
    activityId,
    level,
    length: cfg.length,
    speed: cfg.speed,
    segments,
    interactions,
    hearts,
  };
}

/** Every segment leaves at least one completely free lane (obstacles can also be jumped or slid under). */
export function segmentPassable(seg: Segment): boolean {
  return new Set(seg.obstacles.map((o) => o.lane)).size < LANES;
}

export function validateRunnerStage(s: RunnerStage): boolean {
  if (!s.interactions.length) return false;
  if (
    s.interactions.some(
      (i) => i.at <= 0 || i.at >= s.length || i.lane < 0 || i.lane >= LANES,
    )
  )
    return false;
  for (const seg of s.segments) {
    if (!segmentPassable(seg)) return false;
    if (s.interactions.some((i) => Math.abs(i.at - seg.at) < 200)) return false;
  }
  return true;
}

/** The world slows to a calm walk near an interaction (kindness over speed). */
export function speedAt(
  stage: RunnerStage,
  distance: number,
  pending: Set<string>,
): number {
  const near = stage.interactions.some(
    (i) =>
      pending.has(`${i.activityId}:${i.part}`) &&
      i.at - distance < 260 &&
      i.at - distance > -40,
  );
  return near ? Math.min(60, stage.speed) : stage.speed;
}

/** Runner score: kindness counts far more than distance. */
export const RUNNER_SCORE = { kindness: 10, stage: 100, heart: 2, cleared: 5 } as const;

/** Where a dragged kindness item must be dropped, relative to its scene (or anywhere off the road). */
export type DropTarget = { kind: "offRoad" } | { kind: "near"; dx: number; dy: number; r: number } | { kind: "player"; r: number };
export const ROAD = { left: 225, right: 735 } as const;
export function dropOk(
  t: DropTarget,
  drop: { x: number; y: number },
  scene: { x: number; y: number },
  player: { x: number; y: number },
): boolean {
  if (t.kind === "offRoad") return drop.x < ROAD.left || drop.x > ROAD.right;
  if (t.kind === "player") return Math.hypot(drop.x - player.x, drop.y - player.y) <= t.r;
  return Math.hypot(drop.x - (scene.x + t.dx), drop.y - (scene.y + t.dy)) <= t.r;
}
