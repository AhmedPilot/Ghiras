import { GARDEN_ITEMS, GARDEN_SLOTS, levelForPoints } from "@/config/garden";
import { uid } from "@/lib/id";
import type { GardenState, Profile } from "@/lib/types";

export function unlockedItems(points: number) {
  const lvl = levelForPoints(points).level;
  return GARDEN_ITEMS.filter((i) => i.unlockLevel <= lvl);
}

export function placeItem(profile: Profile, itemId: string, slot: number): Profile {
  const g = profile.garden;
  if (slot < 0 || slot >= GARDEN_SLOTS) return profile;
  if (g.placed.some((p) => p.slot === slot)) return profile;
  if (!unlockedItems(profile.points).some((i) => i.id === itemId)) return profile;
  return { ...profile, garden: { ...g, placed: [...g.placed, { uid: uid("g"), item: itemId, slot }] } };
}

export function moveItem(profile: Profile, itemUid: string, toSlot: number): Profile {
  const g = profile.garden;
  if (toSlot < 0 || toSlot >= GARDEN_SLOTS || g.placed.some((p) => p.slot === toSlot)) return profile;
  return { ...profile, garden: { ...g, placed: g.placed.map((p) => (p.uid === itemUid ? { ...p, slot: toSlot } : p)) } };
}

export function removeItem(profile: Profile, itemUid: string): Profile {
  return { ...profile, garden: { ...profile.garden, placed: profile.garden.placed.filter((p) => p.uid !== itemUid) } };
}

/** Uses one watering can; purely cosmetic and celebratory. Plants never wilt. */
export function waterGarden(profile: Profile, now = Date.now()): Profile {
  const g = profile.garden;
  if (g.water <= 0) return profile;
  const wateredAt: GardenState["wateredAt"] = { ...g.wateredAt };
  for (const p of g.placed) wateredAt[p.slot] = now;
  wateredAt[-1] = now;
  return { ...profile, garden: { ...g, water: g.water - 1, wateredAt } };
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
