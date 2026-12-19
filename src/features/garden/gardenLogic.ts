import { GARDEN_ITEMS, GARDEN_SLOTS, PALETTE_ITEMS, isPlant, levelForPoints, plotsForLevel, type GardenItemDef } from "@/config/garden";
import { uid } from "@/lib/id";
import type { PlacedItem, Profile } from "@/lib/types";

export function unlockedItems(points: number) {
  const lvl = levelForPoints(points).level;
  return PALETTE_ITEMS.filter((i) => i.unlockLevel <= lvl);
}

export function itemDef(id: string): GardenItemDef | undefined {
  return GARDEN_ITEMS.find((i) => i.id === id);
}

/** Number of plots the child can use at their current points. */
export function openPlots(points: number) {
  return plotsForLevel(levelForPoints(points).level);
}

export type Growth = { stage: number; growth: number; grown: boolean; left: number };

/** Growth of a placed item. Decorations and old saved plants count as fully grown. */
export function growthOf(p: PlacedItem): Growth {
  const def = itemDef(p.item);
  if (!isPlant(def)) return { stage: 0, growth: 0, grown: true, left: 0 };
  const stage = Math.min(def.growth, p.stage ?? def.growth);
  return { stage, growth: def.growth, grown: stage >= def.growth, left: def.growth - stage };
}

export function placeItem(profile: Profile, itemId: string, slot: number): Profile {
  const g = profile.garden;
  if (slot < 0 || slot >= Math.min(GARDEN_SLOTS, openPlots(profile.points))) return profile;
  if (g.placed.some((p) => p.slot === slot)) return profile;
  const def = unlockedItems(profile.points).find((i) => i.id === itemId);
  if (!def) return profile;
  const item: PlacedItem = { uid: uid("g"), item: itemId, slot };
  if (isPlant(def)) item.stage = 0;
  return { ...profile, garden: { ...g, placed: [...g.placed, item] } };
}

export function moveItem(profile: Profile, itemUid: string, toSlot: number): Profile {
  const g = profile.garden;
  if (toSlot < 0 || toSlot >= Math.min(GARDEN_SLOTS, openPlots(profile.points)) || g.placed.some((p) => p.slot === toSlot)) return profile;
  return { ...profile, garden: { ...g, placed: g.placed.map((p) => (p.uid === itemUid ? { ...p, slot: toSlot } : p)) } };
}

export function removeItem(profile: Profile, itemUid: string): Profile {
  return { ...profile, garden: { ...profile.garden, placed: profile.garden.placed.filter((p) => p.uid !== itemUid) } };
}

export type WaterResult = "grew" | "grownNow" | "noWater" | "alreadyGrown" | "notPlant" | "missing";

/**
 * Waters one plant with one drop of water: it grows exactly one stage. A grown plant or a
 * decoration does not use water. Plants never wilt and nothing happens if they are not watered.
 */
export function waterPlant(profile: Profile, itemUid: string, now = Date.now()): { profile: Profile; result: WaterResult } {
  const g = profile.garden;
  const target = g.placed.find((p) => p.uid === itemUid);
  if (!target) return { profile, result: "missing" };
  if (!isPlant(itemDef(target.item))) return { profile, result: "notPlant" };
  const before = growthOf(target);
  if (before.grown) return { profile, result: "alreadyGrown" };
  if (g.water <= 0) return { profile, result: "noWater" };
  const stage = before.stage + 1;
  const next: Profile = {
    ...profile,
    garden: {
      ...g,
      water: g.water - 1,
      wateredAt: { ...g.wateredAt, [target.slot]: now },
      placed: g.placed.map((p) => (p.uid === itemUid ? { ...p, stage } : p)),
    },
  };
  return { profile: next, result: stage >= before.growth ? "grownNow" : "grew" };
}

/** Plants fully grown plus decorations: what the garden achievements count. */
export function grownCount(profile: Profile) {
  return profile.garden.placed.filter((p) => growthOf(p).grown).length;
}

export function seasonFor(date: Date, hemisphereNorth = true): "spring" | "summer" | "autumn" | "winter" {
  const m = date.getMonth();
  const north = m >= 2 && m <= 4 ? "spring" : m >= 5 && m <= 7 ? "summer" : m >= 8 && m <= 10 ? "autumn" : "winter";
  if (hemisphereNorth) return north;
  return ({ spring: "autumn", summer: "winter", autumn: "spring", winter: "summer" } as const)[north];
}

export function isNight(date: Date) {
  const h = date.getHours();
  return h < 6 || h >= 19;
}
