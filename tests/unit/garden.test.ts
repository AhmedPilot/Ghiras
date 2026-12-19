import { describe, expect, it } from "vitest";
import { GARDEN_ITEMS, GARDEN_LEVELS, GARDEN_SLOTS, levelForPoints, levelProgress, nextLevel } from "@/config/garden";
import { isNight, moveItem, placeItem, removeItem, seasonFor, unlockedItems, waterGarden } from "@/features/garden/gardenLogic";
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
    expect(unlockedItems(5000)).toHaveLength(GARDEN_ITEMS.length);
  });

  it("places an unlocked item in an empty slot only", () => {
    const item = unlockedItems(0)[0].id;
    const p1 = placeItem(kid(), item, 3);
    expect(p1.garden.placed).toHaveLength(1);
    expect(placeItem(p1, item, 3)).toBe(p1); // occupied
    expect(placeItem(p1, item, -1)).toBe(p1);
    expect(placeItem(p1, item, GARDEN_SLOTS)).toBe(p1);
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

  it("watering uses one can and plants never wilt without water", () => {
    const p = { ...kid(), garden: { ...kid().garden, water: 2 } };
    const w = waterGarden(p, 1000);
    expect(w.garden.water).toBe(1);
    const none = { ...kid(), garden: { ...kid().garden, water: 0 } };
    expect(waterGarden(none)).toBe(none);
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
