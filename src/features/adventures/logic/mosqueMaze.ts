/**
 * متاهة المسجد — maze rules. Mazes are built from a seed (recursive backtracker = always connected),
 * then validated with BFS: home -> (wudu area) -> mosque must be reachable.
 */
import { DIRS, bfsPath, key, type Cell, type Dir } from "./grid";
import { makeRng } from "./rng";

export const PRAYER_ORDER = [
  "fajr",
  "dhuhr",
  "asr",
  "maghrib",
  "isha",
] as const;
export type PrayerId = (typeof PRAYER_ORDER)[number];

/** 0 = path, 1 = hedge/wall. */
export type Maze = {
  id: string;
  prayer: PrayerId;
  level: number;
  w: number;
  h: number;
  tiles: number[][];
  start: Cell;
  mosque: Cell;
  wudu: Cell | null;
};

const SIZES = [
  { cw: 5, ch: 4, loops: 4 },
  { cw: 7, ch: 5, loops: 3 },
  { cw: 8, ch: 6, loops: 2 },
];

export function stageId(prayer: PrayerId, level: number) {
  return `${prayer}-${level + 1}`;
}

export function buildMaze(
  prayer: PrayerId,
  level: number,
  withWudu: boolean,
  seed = "ghiras-maze-v1",
): Maze {
  for (let attempt = 0; attempt < 20; attempt++) {
    const m = generate(
      prayer,
      level,
      withWudu,
      `${seed}:${prayer}:${level}:${attempt}`,
    );
    if (validateMaze(m)) return m;
  }
  throw new Error(`no valid maze for ${prayer} ${level}`);
}

function generate(
  prayer: PrayerId,
  level: number,
  withWudu: boolean,
  seed: string,
): Maze {
  const { cw, ch, loops } = SIZES[level];
  const w = cw * 2 + 1;
  const h = ch * 2 + 1;
  const tiles = Array.from({ length: h }, () =>
    Array.from({ length: w }, () => 1),
  );
  const rng = makeRng(seed);
  const visited = new Set<string>();
  const stack: Cell[] = [{ x: 0, y: ch - 1 }];
  visited.add(key(stack[0]));
  tiles[(ch - 1) * 2 + 1][1] = 0;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const options = rng.shuffle(Object.values(DIRS)).filter((d) => {
      const n = { x: cur.x + d.x, y: cur.y + d.y };
      return (
        n.x >= 0 && n.y >= 0 && n.x < cw && n.y < ch && !visited.has(key(n))
      );
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const d = options[0];
    const n = { x: cur.x + d.x, y: cur.y + d.y };
    tiles[cur.y * 2 + 1 + d.y][cur.x * 2 + 1 + d.x] = 0;
    tiles[n.y * 2 + 1][n.x * 2 + 1] = 0;
    visited.add(key(n));
    stack.push(n);
  }
  // Easier stages get extra openings (more than one way round).
  for (let i = 0, guard = 0; i < loops && guard < 200; guard++) {
    const x = rng.int(1, w - 2);
    const y = rng.int(1, h - 2);
    if (
      tiles[y][x] === 1 &&
      ((x % 2 === 0 && y % 2 === 1) || (x % 2 === 1 && y % 2 === 0))
    ) {
      tiles[y][x] = 0;
      i++;
    }
  }
  const start = { x: 1, y: h - 2 };
  const mosque = { x: w - 2, y: 1 };
  let wudu: Cell | null = null;
  if (withWudu) {
    // The wudu area sits a little way along the route, beside the path.
    const route = bfsPath(w, h, (c) => tiles[c.y][c.x] === 1, start, mosque)!;
    wudu = route[Math.max(2, Math.floor(route.length * 0.35))];
  }
  return {
    id: stageId(prayer, level),
    prayer,
    level,
    w,
    h,
    tiles,
    start,
    mosque,
    wudu,
  };
}

export const isWall = (m: Pick<Maze, "w" | "h" | "tiles">, c: Cell) =>
  c.x < 0 || c.y < 0 || c.x >= m.w || c.y >= m.h || m.tiles[c.y][c.x] === 1;

export function validateMaze(m: Maze): boolean {
  const blocked = (c: Cell) => isWall(m, c);
  if (blocked(m.start) || blocked(m.mosque)) return false;
  if (
    m.wudu &&
    (blocked(m.wudu) ||
      !bfsPath(m.w, m.h, blocked, m.start, m.wudu) ||
      !bfsPath(m.w, m.h, blocked, m.wudu, m.mosque))
  )
    return false;
  return !!bfsPath(m.w, m.h, blocked, m.start, m.mosque);
}

/** Where the child should go next: the wudu area first if it is part of this stage and not done yet. */
export function nextGoal(m: Maze, wuduDone: boolean): Cell {
  return m.wudu && !wuduDone ? m.wudu : m.mosque;
}

/** The glowing hint path from the current position. */
export function hintPath(m: Maze, from: Cell, wuduDone: boolean): Cell[] {
  return (
    bfsPath(m.w, m.h, (c) => isWall(m, c), from, nextGoal(m, wuduDone)) ?? []
  );
}

export function tryMove(m: Maze, from: Cell, dir: Dir): Cell {
  const n = { x: from.x + DIRS[dir].x, y: from.y + DIRS[dir].y };
  return isWall(m, n) ? from : n;
}

/** All 15 stages in play order: 3 per prayer, Fajr first. */
export function allStages(wuduFor: (p: PrayerId) => boolean): Maze[] {
  return PRAYER_ORDER.flatMap((p) =>
    [0, 1, 2].map((lv) => buildMaze(p, lv, wuduFor(p))),
  );
}
