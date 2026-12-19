/** Grid helpers shared by the caterpillar garden and the mosque maze. Cells are [col, row]. */
export type Cell = { x: number; y: number };
export const key = (c: Cell) => `${c.x},${c.y}`;
export const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
} as const;
export type Dir = keyof typeof DIRS;
export const OPPOSITE: Record<Dir, Dir> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

/** Breadth-first search over open cells. Returns the shortest path (start..goal) or null. */
export function bfsPath(
  width: number,
  height: number,
  blocked: (c: Cell) => boolean,
  start: Cell,
  goal: Cell,
): Cell[] | null {
  if (blocked(start) || blocked(goal)) return null;
  const prev = new Map<string, Cell | null>([[key(start), null]]);
  const queue: Cell[] = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    if (same(cur, goal)) {
      const path: Cell[] = [];
      for (let c: Cell | null = cur; c; c = prev.get(key(c)) ?? null)
        path.unshift(c);
      return path;
    }
    for (const d of Object.values(DIRS)) {
      const n = { x: cur.x + d.x, y: cur.y + d.y };
      if (
        n.x < 0 ||
        n.y < 0 ||
        n.x >= width ||
        n.y >= height ||
        blocked(n) ||
        prev.has(key(n))
      )
        continue;
      prev.set(key(n), cur);
      queue.push(n);
    }
  }
  return null;
}

/** All cells reachable from start. */
export function reachable(
  width: number,
  height: number,
  blocked: (c: Cell) => boolean,
  start: Cell,
): Set<string> {
  const seen = new Set<string>([key(start)]);
  const queue: Cell[] = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const d of Object.values(DIRS)) {
      const n = { x: cur.x + d.x, y: cur.y + d.y };
      const k = key(n);
      if (
        n.x < 0 ||
        n.y < 0 ||
        n.x >= width ||
        n.y >= height ||
        blocked(n) ||
        seen.has(k)
      )
        continue;
      seen.add(k);
      queue.push(n);
    }
  }
  return seen;
}

/** Direction of a step between neighbouring cells. */
export function dirBetween(a: Cell, b: Cell): Dir {
  if (b.x > a.x) return "right";
  if (b.x < a.x) return "left";
  if (b.y > a.y) return "down";
  return "up";
}
