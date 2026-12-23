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

export type GardenItemKind =
  | "flower" | "fig" | "grape" | "olive" | "pomegranate" | "palm" | "apple"
  // legacy kinds, kept so gardens saved earlier still display
  | "tree" | "fruit" | "butterfly" | "bird" | "pond" | "stone" | "path" | "bench" | "lantern";

export type FruitDef = { key: string; name: string; plural: string; color: string; yield: number; everyMin: number };

/**
 * A garden item. Plants (`growth` set) are planted as a seed. Each rain starts one growth stage that
 * takes `stageMinutes[stage]` real minutes; then the plant is thirsty again until the next rain.
 * A plant never changes type. Fruit trees, once grown, ripen fruit `everyMin` minutes after each rain.
 * Items marked `legacy` are no longer offered; they only keep older saved gardens displayable.
 */
export type GardenItemDef = {
  id: string;
  kind: GardenItemKind;
  name: string;
  unlockLevel: number;
  color?: string;
  /** Growth stages to fully grow. Only plants have it. */
  growth?: number;
  stageMinutes?: number[];
  fruit?: FruitDef;
  /** Quran references (surah:ayah ranges) shown on the plant card; text comes only from the verified import. */
  quranRefs?: { surah: number; from: number; to: number }[];
  legacy?: boolean;
  visitor?: boolean;
};

export const FRUITS: Record<string, FruitDef> = {
  fig: { key: "fig", name: "تينة", plural: "تينات", color: "#7B4A8C", yield: 4, everyMin: 120 },
  grape: { key: "grape", name: "عنقود عنب", plural: "عناقيد عنب", color: "#7C5CC4", yield: 4, everyMin: 180 },
  olive: { key: "olive", name: "حبة زيتون", plural: "حبات زيتون", color: "#556B2F", yield: 6, everyMin: 360 },
  pomegranate: { key: "pomegranate", name: "رمانة", plural: "رمانات", color: "#C8323C", yield: 3, everyMin: 240 },
  date: { key: "date", name: "تمرة", plural: "تمرات", color: "#9C5A2B", yield: 6, everyMin: 480 },
  apple: { key: "apple", name: "تفاحة", plural: "تفاحات", color: "#E2483D", yield: 4, everyMin: 180 },
  /** From the farm's chickens (one egg a day after their grain), given like fruit. */
  egg: { key: "egg", name: "بيضة", plural: "بيضات", color: "#F3E3C3", yield: 1, everyMin: 0 },
};

/** Flowers are quick (half an hour, then hours); trees take hours to days, like a real farm. */
const FLOWER_MIN = [30, 60, 120];

export const GARDEN_ITEMS: GardenItemDef[] = [
  { id: "flower-orange", kind: "flower", name: "زهرة برتقالية", unlockLevel: 1, color: "#FF9F68", growth: 3, stageMinutes: FLOWER_MIN },
  { id: "flower-purple", kind: "flower", name: "زهرة بنفسجية", unlockLevel: 1, color: "#A78BFA", growth: 3, stageMinutes: FLOWER_MIN },
  { id: "fig", kind: "fig", name: "شجرة تين", unlockLevel: 1, growth: 4, stageMinutes: [60, 120, 240, 360], fruit: FRUITS.fig, quranRefs: [{ surah: 95, from: 1, to: 1 }] },
  { id: "flower-yellow", kind: "flower", name: "زهرة صفراء", unlockLevel: 2, color: "#FFD166", growth: 3, stageMinutes: FLOWER_MIN },
  { id: "grape", kind: "grape", name: "كرمة عنب", unlockLevel: 2, growth: 4, stageMinutes: [60, 120, 240, 480], fruit: FRUITS.grape, quranRefs: [{ surah: 80, from: 24, to: 32 }] },
  { id: "olive", kind: "olive", name: "شجرة زيتون", unlockLevel: 3, growth: 5, stageMinutes: [120, 240, 360, 480, 720], fruit: FRUITS.olive, quranRefs: [{ surah: 95, from: 1, to: 1 }, { surah: 80, from: 24, to: 32 }] },
  { id: "flower-white", kind: "flower", name: "زهرة بيضاء", unlockLevel: 3, color: "#FFFFFF", growth: 3, stageMinutes: FLOWER_MIN },
  { id: "pomegranate", kind: "pomegranate", name: "شجرة رمان", unlockLevel: 4, growth: 5, stageMinutes: [120, 240, 360, 480, 720], fruit: FRUITS.pomegranate },
  { id: "palm", kind: "palm", name: "نخلة", unlockLevel: 5, growth: 6, stageMinutes: [120, 240, 480, 720, 1080, 1440], fruit: FRUITS.date, quranRefs: [{ surah: 80, from: 24, to: 32 }] },
  { id: "apple", kind: "apple", name: "شجرة تفاح", unlockLevel: 6, growth: 4, stageMinutes: [60, 120, 240, 480], fruit: FRUITS.apple },
  // Legacy decorations: no longer offered (the garden is for planting), still drawn if saved earlier.
  { id: "stone", kind: "stone", name: "حجر الزينة", unlockLevel: 1, legacy: true },
  { id: "path", kind: "path", name: "ممر الحديقة", unlockLevel: 1, legacy: true },
  { id: "pond", kind: "pond", name: "بركة صغيرة", unlockLevel: 1, legacy: true },
  { id: "bench", kind: "bench", name: "مقعد خشبي", unlockLevel: 1, legacy: true },
  { id: "lantern", kind: "lantern", name: "فانوس مضيء", unlockLevel: 1, legacy: true },
  { id: "butterfly", kind: "butterfly", name: "فراشة", unlockLevel: 1, color: "#A78BFA", legacy: true, visitor: true },
  { id: "butterfly-blue", kind: "butterfly", name: "فراشة زرقاء", unlockLevel: 1, color: "#74C9F4", legacy: true, visitor: true },
  { id: "bird", kind: "bird", name: "عصفور", unlockLevel: 1, legacy: true, visitor: true },
];

/** Trees saved before fruit trees existed become the closest fruit tree. */
export const ITEM_ALIASES: Record<string, string> = { "tree-round": "apple", "fruit-tree": "fig", "tree-big": "olive" };

/** Items the child can plant. */
export const PALETTE_ITEMS = GARDEN_ITEMS.filter((i) => !i.legacy);

export const isPlant = (def: GardenItemDef | undefined): def is GardenItemDef & { growth: number; stageMinutes: number[] } => typeof def?.growth === "number";

/** Projects of good the child fills with giving points. Buildings are drawn without people. */
export type GoodProject = { id: string; name: string; cost: number; result: string };
export const GOOD_PROJECTS: GoodProject[] = [
  { id: "water-cooler", name: "سقيا ماء", cost: 50, result: "برّادة ماء يشرب منها الناس" },
  { id: "well", name: "حفر بئر", cost: 150, result: "بئر يعطي حديقتك قطرة ماء كل يوم" },
  { id: "orchard", name: "بستان نخيل وقف", cost: 300, result: "بستان نخيل يأكل منه الناس" },
  { id: "school", name: "مدرسة لتحفيظ القرآن", cost: 500, result: "مدرسة صغيرة يتعلم فيها الأطفال" },
];

export const GARDEN_COLS = 6;
export const GARDEN_ROWS = 4;
export const GARDEN_SLOTS = GARDEN_COLS * GARDEN_ROWS;

/** Plots open as the child learns: 6 at level 1, then 3 more per level, up to all 24. */
export function plotsForLevel(level: number): number {
  return Math.min(GARDEN_SLOTS, 6 + 3 * (Math.max(1, level) - 1));
}
