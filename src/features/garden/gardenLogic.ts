import { GARDEN_ITEMS, GARDEN_SLOTS, GOOD_PROJECTS, ITEM_ALIASES, PALETTE_ITEMS, isPlant, levelForPoints, plotsForLevel, type GardenItemDef } from "@/config/garden";
import { uid } from "@/lib/id";
import type { FarmState, GivingState, PlacedItem, Profile } from "@/lib/types";

const MIN = 60_000;

export function unlockedItems(points: number) {
  const lvl = levelForPoints(points).level;
  return PALETTE_ITEMS.filter((i) => i.unlockLevel <= lvl);
}

export function itemDef(id: string): GardenItemDef | undefined {
  const real = ITEM_ALIASES[id] ?? id;
  return GARDEN_ITEMS.find((i) => i.id === real);
}

/** Number of plots the child can use at their current points. */
export function openPlots(points: number) {
  return plotsForLevel(levelForPoints(points).level);
}

/** Applies a growth timer that has finished: the plant gains a stage, or its fruit ripens. */
export function settle(p: PlacedItem, now: number): PlacedItem {
  if (p.growingUntil === undefined || p.growingUntil > now) return p;
  const def = itemDef(p.item);
  const { growingUntil: _done, ...rest } = p;
  void _done;
  if (!isPlant(def)) return rest;
  const stage = Math.min(def.growth, p.stage ?? def.growth);
  if (stage < def.growth) return { ...rest, stage: stage + 1 };
  return def.fruit ? { ...rest, stage, fruitReady: true } : { ...rest, stage };
}

export type PlantState = "seed" | "thirsty" | "growing" | "fruit" | "done";

export type Growth = { stage: number; growth: number; grown: boolean; left: number; state: PlantState; msLeft: number };

/** Growth of a placed item at a moment. Decorations and old saved plants count as fully grown. */
export function growthOf(raw: PlacedItem, now = Date.now()): Growth {
  const def = itemDef(raw.item);
  if (!isPlant(def)) return { stage: 0, growth: 0, grown: true, left: 0, state: "done", msLeft: 0 };
  const p = settle(raw, now);
  const stage = Math.min(def.growth, p.stage ?? def.growth);
  const grown = stage >= def.growth;
  const msLeft = p.growingUntil !== undefined ? Math.max(0, p.growingUntil - now) : 0;
  let state: PlantState;
  if (p.growingUntil !== undefined) state = "growing";
  else if (grown && def.fruit && p.fruitReady) state = "fruit";
  else if (grown && !def.fruit) state = "done";
  else state = "thirsty";
  return { stage, growth: def.growth, grown, left: def.growth - stage, state, msLeft };
}

/** Minutes the next rain starts for this plant, or null when it does not need rain. */
export function nextGrowMinutes(raw: PlacedItem, now = Date.now()): number | null {
  const def = itemDef(raw.item);
  if (!isPlant(def)) return null;
  const g = growthOf(raw, now);
  if (g.state !== "thirsty") return null;
  if (!g.grown) return def.stageMinutes[g.stage] ?? def.stageMinutes[def.stageMinutes.length - 1];
  return def.fruit?.everyMin ?? null;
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

export type RainResult = { profile: Profile; result: "rained" | "noWater" | "nothingThirsty"; watered: number; soonestMin: number };

/**
 * One drop of water becomes rain over the whole garden: every thirsty plant drinks and starts
 * growing for its stage's time. Plants that are already growing or finished are left alone, and
 * no water is used if nothing is thirsty. Plants never wilt.
 */
export function rain(profile: Profile, now = Date.now()): RainResult {
  const g = profile.garden;
  const settled = g.placed.map((p) => settle(p, now));
  const thirsty = settled.filter((p) => nextGrowMinutes(p, now) !== null);
  if (thirsty.length === 0) return { profile, result: "nothingThirsty", watered: 0, soonestMin: 0 };
  if (g.water <= 0) return { profile, result: "noWater", watered: 0, soonestMin: 0 };
  let soonest = Infinity;
  const wateredAt = { ...g.wateredAt };
  const placed = settled.map((p) => {
    const min = nextGrowMinutes(p, now);
    if (min === null) return p;
    soonest = Math.min(soonest, min);
    wateredAt[p.slot] = now;
    return { ...p, growingUntil: now + min * MIN };
  });
  return { profile: { ...profile, garden: { ...g, water: g.water - 1, wateredAt, placed } }, result: "rained", watered: thirsty.length, soonestMin: soonest };
}

export const emptyGiving = (): GivingState => ({ basket: {}, total: 0, progress: 0, current: GOOD_PROJECTS[0].id, built: [] });

export function givingOf(profile: Profile): GivingState {
  return profile.garden.giving ?? emptyGiving();
}

/** Picks ripe fruit into the basket. The tree is then thirsty again for its next fruit. */
export function harvest(profile: Profile, itemUid: string, now = Date.now()): { profile: Profile; picked: number; fruitKey?: string } {
  const g = profile.garden;
  const target = g.placed.find((p) => p.uid === itemUid);
  const def = target ? itemDef(target.item) : undefined;
  if (!target || !def?.fruit || growthOf(target, now).state !== "fruit") return { profile, picked: 0 };
  const giving = givingOf(profile);
  const key = def.fruit.key;
  const placed = g.placed.map((p) => {
    if (p.uid !== itemUid) return p;
    const s = settle(p, now);
    return { ...s, fruitReady: false };
  });
  const basket = { ...giving.basket, [key]: (giving.basket[key] ?? 0) + def.fruit.yield };
  return { profile: { ...profile, garden: { ...g, placed, giving: { ...giving, basket } } }, picked: def.fruit.yield, fruitKey: key };
}

export type GiveWay = "needy" | "neighbors" | "family";

/**
 * Gives every fruit in the basket. Each fruit is one giving point, added to the chosen project.
 * Giving points are not learning points and are never called حسنات or أجر.
 */
export function giveBasket(profile: Profile, _way: GiveWay): { profile: Profile; given: number; built: string[] } {
  void _way;
  const giving = givingOf(profile);
  const given = Object.values(giving.basket).reduce((a, b) => a + b, 0);
  if (given <= 0) return { profile, given: 0, built: [] };
  let progress = giving.progress + given;
  let current = giving.current;
  const builtNow: string[] = [];
  const built = [...giving.built];
  while (current) {
    const project = GOOD_PROJECTS.find((x) => x.id === current);
    if (!project || progress < project.cost) break;
    progress -= project.cost;
    built.push(project.id);
    builtNow.push(project.id);
    current = GOOD_PROJECTS.find((x) => !built.includes(x.id))?.id ?? null;
  }
  if (!current) progress = 0;
  const next: GivingState = { ...giving, basket: {}, total: giving.total + given, progress, current, built };
  return { profile: { ...profile, garden: { ...profile.garden, giving: next } }, given, built: builtNow };
}

/** Chooses which project the giving points fill next. Progress already collected stays. */
export function chooseProject(profile: Profile, projectId: string): Profile {
  const giving = givingOf(profile);
  if (giving.built.includes(projectId) || !GOOD_PROJECTS.some((p) => p.id === projectId)) return profile;
  return { ...profile, garden: { ...profile.garden, giving: { ...giving, current: projectId } } };
}

/** A built well gives one drop of water per day, claimed on the first garden visit of the day. */
export function claimWell(profile: Profile, day: string): { profile: Profile; claimed: boolean } {
  const giving = givingOf(profile);
  if (!giving.built.includes("well") || giving.wellDay === day) return { profile, claimed: false };
  return { profile: { ...profile, garden: { ...profile.garden, water: profile.garden.water + 1, giving: { ...giving, wellDay: day } } }, claimed: true };
}

/** Plants fully grown: what the garden achievements count. */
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

// ---------- The farm's animals ----------

export const farmOf = (profile: Profile): FarmState => profile.garden.farm ?? {};
const withFarm = (profile: Profile, farm: FarmState): Profile => ({ ...profile, garden: { ...profile.garden, farm } });

/** Breakfast for the dog, once a day. A second try that day changes nothing (the dog is already full). */
export function feedDog(profile: Profile, day: string): { profile: Profile; fed: boolean } {
  const farm = farmOf(profile);
  if (farm.dogFedDay === day) return { profile, fed: false };
  return { profile: withFarm(profile, { ...farm, dogFedDay: day }), fed: true };
}

export function patDog(profile: Profile): Profile {
  const farm = farmOf(profile);
  return withFarm(profile, { ...farm, dogPats: (farm.dogPats ?? 0) + 1 });
}

/** Grain for the chickens, once a day: they thank the child with one egg in the coop. */
export function feedChickens(profile: Profile, day: string): { profile: Profile; fed: boolean } {
  const farm = farmOf(profile);
  if (farm.chickensFedDay === day) return { profile, fed: false };
  return { profile: withFarm(profile, { ...farm, chickensFedDay: day, eggReady: true }), fed: true };
}

/** The egg goes into the basket of good, to be given like fruit (one giving point). */
export function collectEgg(profile: Profile): { profile: Profile; collected: boolean } {
  const farm = farmOf(profile);
  if (!farm.eggReady) return { profile, collected: false };
  const giving = givingOf(profile);
  const basket = { ...giving.basket, egg: (giving.basket.egg ?? 0) + 1 };
  return {
    profile: { ...profile, garden: { ...profile.garden, farm: { ...farm, eggReady: false }, giving: { ...giving, basket } } },
    collected: true,
  };
}
