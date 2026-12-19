/** Garden growth levels and unlockable items. Plants never die and missed days are never punished. */
export type GardenLevel = { level: number; key: string; name: string; minPoints: number };

export const GARDEN_LEVELS: GardenLevel[] = [
  { level: 1, key: "seed", name: "بذرة", minPoints: 0 },
  { level: 2, key: "sprout", name: "نبتة", minPoints: 100 },
  { level: 3, key: "sapling", name: "شتلة", minPoints: 300 },
  { level: 4, key: "tree", name: "شجرة", minPoints: 700 },
  { level: 5, key: "palm", name: "نخلة", minPoints: 1500 },
  { level: 6, key: "orchard", name: "بستان", minPoints: 3000 },
  { level: 7, key: "full-garden", name: "حديقة متكاملة", minPoints: 5000 },
];

export function levelForPoints(points: number): GardenLevel {
  let current = GARDEN_LEVELS[0];
  for (const l of GARDEN_LEVELS) if (points >= l.minPoints) current = l;
  return current;
}

export function nextLevel(points: number): GardenLevel | null {
  return GARDEN_LEVELS.find((l) => l.minPoints > points) ?? null;
}

/** Progress (0..1) from the current level to the next one. */
export function levelProgress(points: number): number {
  const cur = levelForPoints(points);
  const nxt = nextLevel(points);
  if (!nxt) return 1;
  return Math.min(1, (points - cur.minPoints) / (nxt.minPoints - cur.minPoints));
}

export type GardenItemKind = "tree" | "flower" | "butterfly" | "bird" | "pond" | "stone" | "path" | "fruit" | "bench" | "lantern";

/**
 * A garden item. Plants (`growth` set) are planted as a seed and grow one stage per watering
 * until they reach `growth` waterings. A plant never changes type: a flower seed always becomes
 * a flower and a tree seed always becomes a tree. Decorations have no `growth` and are placed
 * ready-made. Visitors (butterflies, birds) are not placed by the child: they come by themselves
 * when flowers bloom and trees grow (`visitor: true` keeps old saved ones displayable).
 */
export type GardenItemDef = {
  id: string;
  kind: GardenItemKind;
  name: string;
  unlockLevel: number;
  color?: string;
  /** Waterings needed to fully grow. Only plants have it. */
  growth?: number;
  visitor?: boolean;
};

export const GARDEN_ITEMS: GardenItemDef[] = [
  { id: "flower-orange", kind: "flower", name: "زهرة برتقالية", unlockLevel: 1, color: "#FF9F68", growth: 3 },
  { id: "flower-purple", kind: "flower", name: "زهرة بنفسجية", unlockLevel: 1, color: "#A78BFA", growth: 3 },
  { id: "stone", kind: "stone", name: "حجر الزينة", unlockLevel: 1 },
  { id: "flower-yellow", kind: "flower", name: "زهرة صفراء", unlockLevel: 2, color: "#FFD166", growth: 3 },
  { id: "path", kind: "path", name: "ممر الحديقة", unlockLevel: 2 },
  { id: "tree-round", kind: "tree", name: "شجرة مستديرة", unlockLevel: 3, growth: 4 },
  { id: "pond", kind: "pond", name: "بركة صغيرة", unlockLevel: 4 },
  { id: "fruit-tree", kind: "fruit", name: "شجرة مثمرة", unlockLevel: 4, growth: 5 },
  { id: "bench", kind: "bench", name: "مقعد خشبي", unlockLevel: 5 },
  { id: "palm", kind: "tree", name: "نخلة", unlockLevel: 5, growth: 5 },
  { id: "lantern", kind: "lantern", name: "فانوس مضيء", unlockLevel: 6 },
  { id: "flower-white", kind: "flower", name: "زهرة بيضاء", unlockLevel: 6, color: "#FFFFFF", growth: 3 },
  { id: "tree-big", kind: "tree", name: "شجرة كبيرة", unlockLevel: 7, growth: 6 },
  // Visitors: never offered in the palette.
  { id: "butterfly", kind: "butterfly", name: "فراشة", unlockLevel: 1, color: "#A78BFA", visitor: true },
  { id: "butterfly-blue", kind: "butterfly", name: "فراشة زرقاء", unlockLevel: 1, color: "#74C9F4", visitor: true },
  { id: "bird", kind: "bird", name: "عصفور", unlockLevel: 1, visitor: true },
];

/** Items the child can choose from (seeds and decorations). */
export const PALETTE_ITEMS = GARDEN_ITEMS.filter((i) => !i.visitor);

export const isPlant = (def: GardenItemDef | undefined): def is GardenItemDef & { growth: number } => typeof def?.growth === "number";

export const GARDEN_COLS = 6;
export const GARDEN_ROWS = 4;
export const GARDEN_SLOTS = GARDEN_COLS * GARDEN_ROWS;

/** Plots open as the child learns: 6 at level 1, then 3 more per level, up to all 24. */
export function plotsForLevel(level: number): number {
  return Math.min(GARDEN_SLOTS, 6 + 3 * (Math.max(1, level) - 1));
}
