/**
 * رحلة الثلاثين جزءًا — pure game rules (no Phaser), so every rule is unit-tested.
 * The caterpillar moves on a grid; it never dies: walls and stones simply stop it,
 * it may cross its own body, and a wrong flower only wiggles.
 */
import {
  DIRS,
  bfsPath,
  key,
  reachable,
  same,
  type Cell,
  type Dir,
} from "./grid";
import { makeRng } from "./rng";

export const QJ_COLS = 16;
export const QJ_ROWS = 11;
export const QJ_MAX_BODY = 12;
/** Safe start: head at (3,5) facing right, nothing spawns within this box. */
export const QJ_START: Cell = { x: 3, y: 5 };

export type QJLevel = { id: string; from: number; to: number };
export type Flower = { n: number; cell: Cell };
export type QJState = {
  levelId: string;
  from: number;
  to: number;
  target: number;
  collected: number[];
  body: Cell[];
  dir: Dir;
  obstacles: Cell[];
  flowers: Flower[];
  seed: string;
  spawn: number;
  score: number;
  done: boolean;
};

export type QJEvent =
  | { type: "move" }
  | { type: "blocked" }
  | { type: "correct"; n: number }
  | { type: "wrong"; n: number; expected: number }
  | { type: "complete" };

const inSafeZone = (c: Cell) =>
  Math.abs(c.x - QJ_START.x) <= 2 && Math.abs(c.y - QJ_START.y) <= 1;
const inside = (c: Cell) =>
  c.x >= 0 && c.y >= 0 && c.x < QJ_COLS && c.y < QJ_ROWS;

/** Stones are placed so that every free cell stays connected and the start area stays clear. */
export function makeObstacles(seed: string, count = 10): Cell[] {
  for (let attempt = 0; attempt < 50; attempt++) {
    const rng = makeRng(`${seed}:stones:${attempt}`);
    const stones: Cell[] = [];
    const taken = new Set<string>();
    while (stones.length < count) {
      const c = { x: rng.int(1, QJ_COLS - 2), y: rng.int(1, QJ_ROWS - 2) };
      if (inSafeZone(c) || taken.has(key(c))) continue;
      stones.push(c);
      taken.add(key(c));
    }
    const free = QJ_COLS * QJ_ROWS - stones.length;
    if (
      reachable(QJ_COLS, QJ_ROWS, (c) => taken.has(key(c)), QJ_START).size ===
      free
    )
      return stones;
  }
  return [];
}

export function createLevel(level: QJLevel, seed: string): QJState {
  const body = [
    QJ_START,
    { x: QJ_START.x - 1, y: QJ_START.y },
    { x: QJ_START.x - 2, y: QJ_START.y },
  ];
  const state: QJState = {
    levelId: level.id,
    from: level.from,
    to: level.to,
    target: level.from,
    collected: [],
    body,
    dir: "right",
    obstacles: makeObstacles(seed),
    flowers: [],
    seed,
    spawn: 0,
    score: 0,
    done: false,
  };
  return spawnFlowers(state);
}

/** Numbers on screen: the target plus up to two of the next numbers as gentle decoys. */
export function flowerNumbers(s: Pick<QJState, "target" | "to">): number[] {
  const out = [s.target];
  for (let n = s.target + 1; n <= s.to && out.length < 3; n++) out.push(n);
  return out;
}

/** Places flowers on free, reachable cells away from the head; deterministic from seed + spawn count. */
export function spawnFlowers(s: QJState): QJState {
  if (s.done) return { ...s, flowers: [] };
  const stones = new Set(s.obstacles.map(key));
  const blocked = (c: Cell) => stones.has(key(c));
  const head = s.body[0];
  const rng = makeRng(`${s.seed}:flowers:${s.spawn}`);
  const bodyKeys = new Set(s.body.map(key));
  const flowers: Flower[] = [];
  const used = new Set<string>();
  for (const n of flowerNumbers(s)) {
    for (let tries = 0; tries < 500; tries++) {
      const c = { x: rng.int(0, QJ_COLS - 1), y: rng.int(0, QJ_ROWS - 1) };
      const k = key(c);
      const far = Math.abs(c.x - head.x) + Math.abs(c.y - head.y) >= 4;
      if (
        !far ||
        stones.has(k) ||
        bodyKeys.has(k) ||
        used.has(k) ||
        inSafeZone(c)
      )
        continue;
      if (!bfsPath(QJ_COLS, QJ_ROWS, blocked, head, c)) continue;
      // A decoy must never wall off the target flower.
      const target = flowers[0]?.cell;
      if (
        target &&
        !bfsPath(
          QJ_COLS,
          QJ_ROWS,
          (x) =>
            blocked(x) || same(x, c) || (used.has(key(x)) && !same(x, target)),
          head,
          target,
        )
      )
        continue;
      flowers.push({ n, cell: c });
      used.add(k);
      break;
    }
  }
  return { ...s, flowers, spawn: s.spawn + 1 };
}

/**
 * Advances one grid step in `want`. Turning straight back is allowed (the caterpillar may cross its
 * own body), so a child facing a stone is never stuck.
 */
export function step(
  s: QJState,
  want?: Dir,
): { state: QJState; event: QJEvent } {
  if (s.done) return { state: s, event: { type: "complete" } };
  const dir = want ?? s.dir;
  const head = s.body[0];
  const next = { x: head.x + DIRS[dir].x, y: head.y + DIRS[dir].y };
  if (!inside(next) || s.obstacles.some((o) => same(o, next)))
    return { state: { ...s, dir }, event: { type: "blocked" } };
  const flower = s.flowers.find((f) => same(f.cell, next));
  if (flower && flower.n !== s.target)
    return {
      state: { ...s, dir },
      event: { type: "wrong", n: flower.n, expected: s.target },
    };
  const grow = !!flower && s.body.length < QJ_MAX_BODY;
  const body = [next, ...(grow ? s.body : s.body.slice(0, -1))];
  if (!flower) return { state: { ...s, dir, body }, event: { type: "move" } };
  const collected = [...s.collected, flower.n];
  const done = flower.n === s.to;
  const moved: QJState = {
    ...s,
    dir,
    body,
    collected,
    target: done ? s.target : s.target + 1,
    score: s.score + 10,
    done,
  };
  return {
    state: done
      ? { ...moved, flowers: [], score: moved.score + 100 }
      : spawnFlowers(moved),
    event: { type: "correct", n: flower.n },
  };
}

/** Shortest route for the hint arrow / test driver. */
export function routeToTarget(s: QJState): Cell[] | null {
  const f = s.flowers.find((x) => x.n === s.target);
  if (!f) return null;
  const stones = new Set(s.obstacles.map(key));
  const others = new Set(
    s.flowers.filter((x) => x.n !== s.target).map((x) => key(x.cell)),
  );
  return bfsPath(
    QJ_COLS,
    QJ_ROWS,
    (c) => stones.has(key(c)) || others.has(key(c)),
    s.body[0],
    f.cell,
  );
}

/** A resumed game must never start facing a wall or stone: turn toward an open neighbour. */
export function safeResume(s: QJState): QJState {
  const head = s.body[0];
  const open = (d: Dir) => {
    const n = { x: head.x + DIRS[d].x, y: head.y + DIRS[d].y };
    return (
      inside(n) &&
      !s.obstacles.some((o) => same(o, n)) &&
      !s.flowers.some((f) => same(f.cell, n))
    );
  };
  if (open(s.dir)) return s;
  const d = (["right", "up", "down", "left"] as Dir[]).find(open) ?? s.dir;
  return { ...s, dir: d };
}
