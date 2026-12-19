import { describe, expect, it } from "vitest";
import { GARDEN_ITEMS, GARDEN_LEVELS, GARDEN_SLOTS, PALETTE_ITEMS, levelForPoints, levelProgress, nextLevel, plotsForLevel } from "@/config/garden";
import { growthOf, grownCount, isNight, moveItem, openPlots, placeItem, removeItem, seasonFor, unlockedItems, waterPlant } from "@/features/garden/gardenLogic";
import { createProfile } from "@/lib/profile";

const kid = (points = 0) => ({ ...createProfile({ nickname: "علي", ageGroup: "buds", avatar: "sun" }), points });

describe("garden levels", () => {
  it("has the 7 levels at the specified thresholds", () => {
    expect(GARDEN_LEVELS.map((l) => l.minPoints)).toEqual([0, 100, 300, 700, 1500, 3000, 5000]);
  });
  it.each([
    [0, 1], [99, 1], [100, 2], [299, 2], [300, 3], [700, 4], [1500, 5], [2999, 5], [3000, 6], [5000, 7], [99999, 7],
  ])("%i points → level %i", (pts, lvl) => {
    expect(levelForPoints(pts).level).toBe(lvl);
  });
  it("reports progress and the next level", () => {
    expect(levelProgress(50)).toBeCloseTo(0.5);
    expect(nextLevel(50)?.level).toBe(2);
    expect(nextLevel(5000)).toBeNull();
    expect(levelProgress(6000)).toBe(1);
  });
});

describe("garden logic", () => {
  it("unlocks items by level", () => {
    const lvl1 = unlockedItems(0);
    expect(lvl1.length).toBeGreaterThan(0);
    expect(lvl1.every((i) => i.unlockLevel === 1)).toBe(true);
    expect(unlockedItems(5000)).toHaveLength(PALETTE_ITEMS.length);
    expect(unlockedItems(5000).some((i) => i.visitor)).toBe(false);
    expect(GARDEN_ITEMS.length).toBeGreaterThan(PALETTE_ITEMS.length);
  });

  it("places an unlocked item in an empty slot only", () => {
    const item = unlockedItems(0)[0].id;
    const p1 = placeItem(kid(), item, 3);
    expect(p1.garden.placed).toHaveLength(1);
    expect(placeItem(p1, item, 3)).toBe(p1); // occupied
    expect(placeItem(p1, item, -1)).toBe(p1);
    expect(placeItem(p1, item, GARDEN_SLOTS)).toBe(p1);
    expect(placeItem(p1, item, openPlots(0))).toBe(p1); // plot not open yet at level 1
  });

  it("opens plots with level: 6 at level 1, +3 per level, all 24 at level 7", () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(plotsForLevel)).toEqual([6, 9, 12, 15, 18, 21, 24]);
    expect(openPlots(0)).toBe(6);
    expect(openPlots(5000)).toBe(GARDEN_SLOTS);
  });

  it("refuses locked items", () => {
    const locked = GARDEN_ITEMS.find((i) => i.unlockLevel > 1)!;
    const p = kid();
    expect(placeItem(p, locked.id, 0)).toBe(p);
  });

  it("moves and removes items", () => {
    const item = unlockedItems(0)[0].id;
    const p1 = placeItem(kid(), item, 0);
    const uid = p1.garden.placed[0].uid;
    const p2 = moveItem(p1, uid, 5);
    expect(p2.garden.placed[0].slot).toBe(5);
    const p3 = placeItem(p2, item, 0);
    expect(moveItem(p3, uid, 0)).toBe(p3); // target occupied
    expect(removeItem(p3, uid).garden.placed).toHaveLength(1);
  });

  it("plants a seed that grows one stage per watering and keeps its type", () => {
    const base = { ...kid(), garden: { ...kid().garden, water: 10 } };
    let p = placeItem(base, "flower-orange", 0);
    const plant = p.garden.placed[0];
    expect(plant.stage).toBe(0);
    expect(growthOf(plant)).toMatchObject({ stage: 0, growth: 3, grown: false, left: 3 });
    const r1 = waterPlant(p, plant.uid, 1000);
    expect(r1.result).toBe("grew");
    expect(r1.profile.garden.water).toBe(9);
    expect(r1.profile.garden.wateredAt[0]).toBe(1000);
    p = r1.profile;
    p = waterPlant(p, plant.uid).profile;
    const r3 = waterPlant(p, plant.uid);
    expect(r3.result).toBe("grownNow");
    p = r3.profile;
    expect(p.garden.placed[0].item).toBe("flower-orange"); // a flower stays a flower
    const r4 = waterPlant(p, plant.uid);
    expect(r4.result).toBe("alreadyGrown");
    expect(r4.profile).toBe(p); // no water wasted
    expect(p.garden.water).toBe(7);
  });

  it("needs water, and decorations do not take water", () => {
    const dry = placeItem(kid(), "flower-purple", 1);
    expect(waterPlant(dry, dry.garden.placed[0].uid).result).toBe("noWater");
    const wet = { ...kid(), garden: { ...kid().garden, water: 2 } };
    const deco = placeItem(wet, "stone", 2);
    const r = waterPlant(deco, deco.garden.placed[0].uid);
    expect(r.result).toBe("notPlant");
    expect(r.profile.garden.water).toBe(2);
    expect(waterPlant(wet, "nope").result).toBe("missing");
  });

  it("treats gardens saved before seeds existed as fully grown and counts grown items", () => {
    const old = { ...kid(), garden: { ...kid().garden, placed: [{ uid: "a", item: "tree-round", slot: 0 }, { uid: "b", item: "butterfly", slot: 1 }] } };
    expect(growthOf(old.garden.placed[0]).grown).toBe(true);
    expect(grownCount(old)).toBe(2);
    const seeded = placeItem(old, "flower-orange", 2);
    expect(grownCount(seeded)).toBe(2);
  });

  it("derives season and night", () => {
    expect(seasonFor(new Date(2026, 3, 1))).toBe("spring");
    expect(seasonFor(new Date(2026, 6, 1))).toBe("summer");
    expect(seasonFor(new Date(2026, 9, 1))).toBe("autumn");
    expect(seasonFor(new Date(2026, 0, 1))).toBe("winter");
    expect(seasonFor(new Date(2026, 0, 1), false)).toBe("summer");
    expect(isNight(new Date(2026, 0, 1, 21))).toBe(true);
    expect(isNight(new Date(2026, 0, 1, 12))).toBe(false);
  });
});
