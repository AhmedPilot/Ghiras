import { describe, expect, it } from "vitest";
import { FRUITS, GARDEN_ITEMS, GARDEN_LEVELS, GARDEN_SLOTS, PALETTE_ITEMS, levelForPoints, levelProgress, nextLevel, plotsForLevel } from "@/config/garden";
import { chooseProject, claimWell, collectEgg, farmOf, feedChickens, feedDog, giveBasket, patDog, givingOf, growthOf, grownCount, harvest, isNight, itemDef, moveItem, openPlots, placeItem, rain, removeItem, seasonFor, unlockedItems } from "@/features/garden/gardenLogic";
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
    expect(unlockedItems(5000).some((i) => i.legacy)).toBe(false);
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
    const locked = PALETTE_ITEMS.find((i) => i.unlockLevel > 1)!;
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

  const MIN = 60_000;
  const minutesOf = (id: string) => GARDEN_ITEMS.find((i) => i.id === id)?.stageMinutes ?? [];
  const FLOWER = minutesOf("flower-orange");
  const FIG = minutesOf("fig");

  it("timers are long enough to come back to, like a real farm (at least half an hour per stage)", () => {
    for (const item of GARDEN_ITEMS) for (const m of item.stageMinutes ?? []) expect(m).toBeGreaterThanOrEqual(30);
    for (const f of Object.values(FRUITS)) if (f.key !== "egg") expect(f.everyMin).toBeGreaterThanOrEqual(60);
  });
  const wet = (water = 10, points = 0) => ({ ...kid(points), garden: { ...kid().garden, water } });

  it("one rain waters every thirsty plant and uses one drop", () => {
    let p = placeItem(wet(), "flower-orange", 0);
    p = placeItem(p, "fig", 1);
    expect(growthOf(p.garden.placed[0], 0).state).toBe("thirsty");
    const r = rain(p, 0);
    expect(r.result).toBe("rained");
    expect(r.watered).toBe(2);
    expect(r.soonestMin).toBe(FLOWER[0]);
    expect(r.profile.garden.water).toBe(9);
    expect(growthOf(r.profile.garden.placed[0], 60_000).state).toBe("growing");
    // Nothing thirsty while growing: no water is used.
    const again = rain(r.profile, MIN);
    expect(again.result).toBe("nothingThirsty");
    expect(again.profile).toBe(r.profile);
  });

  it("a plant grows one stage after its timer, then is thirsty again; a flower stays a flower", () => {
    let p = placeItem(wet(), "flower-orange", 0);
    let t = 0;
    for (const minutes of FLOWER) {
      p = rain(p, t).profile;
      expect(growthOf(p.garden.placed[0], t + minutes * MIN - 1).state).toBe("growing");
      t += minutes * MIN;
    }
    const g = growthOf(p.garden.placed[0], t);
    expect(g).toMatchObject({ stage: 3, grown: true, state: "done" });
    expect(p.garden.placed[0].item).toBe("flower-orange");
    expect(rain(p, t).result).toBe("nothingThirsty");
  });

  it("needs water and never wilts", () => {
    const dry = placeItem(kid(), "flower-purple", 1);
    expect(rain(dry, 0).result).toBe("noWater");
    // A week later it is still there and just thirsty.
    expect(growthOf(dry.garden.placed[0], 7 * 24 * 60 * MIN).state).toBe("thirsty");
  });

  it("fruit trees ripen after growing, are picked into the basket, then need rain again", () => {
    let p = placeItem(wet(20), "fig", 0);
    let t = 0;
    for (const minutes of FIG) {
      p = rain(p, t).profile;
      t += minutes * MIN;
    }
    expect(growthOf(p.garden.placed[0], t)).toMatchObject({ grown: true, state: "thirsty" });
    expect(harvest(p, p.garden.placed[0].uid, t).picked).toBe(0);
    p = rain(p, t).profile;
    t += FRUITS.fig.everyMin * MIN;
    expect(growthOf(p.garden.placed[0], t).state).toBe("fruit");
    const h = harvest(p, p.garden.placed[0].uid, t);
    expect(h.picked).toBe(4);
    expect(givingOf(h.profile).basket.fig).toBe(4);
    expect(growthOf(h.profile.garden.placed[0], t).state).toBe("thirsty");
  });

  it("giving empties the basket into giving points and builds projects in order", () => {
    const base = wet();
    const withFruit = { ...base, garden: { ...base.garden, giving: { ...givingOf(base), basket: { date: 60 } } } };
    const r = giveBasket(withFruit, "needy");
    expect(r.given).toBe(60);
    expect(r.built).toEqual(["water-cooler"]);
    const giving = givingOf(r.profile);
    expect(giving.basket).toEqual({});
    expect(giving.total).toBe(60);
    expect(giving.current).toBe("well");
    expect(giving.progress).toBe(10);
    expect(r.profile.points).toBe(base.points); // giving points are not learning points
    expect(giveBasket(r.profile, "family").given).toBe(0);
    expect(givingOf(chooseProject(r.profile, "school")).current).toBe("school");
    expect(chooseProject(r.profile, "water-cooler")).toBe(r.profile); // already built
  });

  it("a built well gives one drop a day", () => {
    const base = wet(0);
    const p = { ...base, garden: { ...base.garden, giving: { ...givingOf(base), built: ["well"] } } };
    const c1 = claimWell(p, "2026-12-19");
    expect(c1.claimed).toBe(true);
    expect(c1.profile.garden.water).toBe(1);
    expect(claimWell(c1.profile, "2026-12-19").claimed).toBe(false);
    expect(claimWell(c1.profile, "2026-12-20").claimed).toBe(true);
    expect(claimWell(base, "2026-12-19").claimed).toBe(false);
  });

  it("keeps gardens saved earlier: old trees become fruit trees, fully grown", () => {
    expect(itemDef("tree-round")?.id).toBe("apple");
    expect(itemDef("fruit-tree")?.id).toBe("fig");
    const old = { ...kid(), garden: { ...kid().garden, placed: [{ uid: "a", item: "tree-round", slot: 0 }, { uid: "b", item: "stone", slot: 1 }] } };
    expect(growthOf(old.garden.placed[0], 0)).toMatchObject({ grown: true, state: "thirsty" });
    expect(grownCount(old)).toBe(2);
    expect(grownCount(placeItem(old, "flower-orange", 2))).toBe(2);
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

describe("farm animals", () => {
  it("feeds the dog once a day; a second try the same day changes nothing", () => {
    const p = kid();
    const a = feedDog(p, "2026-12-23");
    expect(a.fed).toBe(true);
    expect(farmOf(a.profile).dogFedDay).toBe("2026-12-23");
    const b = feedDog(a.profile, "2026-12-23");
    expect(b.fed).toBe(false);
    expect(b.profile).toBe(a.profile);
    expect(feedDog(a.profile, "2026-12-24").fed).toBe(true);
    expect(farmOf(patDog(patDog(p))).dogPats).toBe(2);
  });

  it("chickens give one egg a day after their grain; the egg goes to the basket of good", () => {
    const p = kid();
    expect(collectEgg(p).collected).toBe(false);
    const fed = feedChickens(p, "2026-12-23").profile;
    expect(farmOf(fed).eggReady).toBe(true);
    expect(feedChickens(fed, "2026-12-23").fed).toBe(false);
    const got = collectEgg(fed);
    expect(got.collected).toBe(true);
    expect(givingOf(got.profile).basket.egg).toBe(1);
    expect(farmOf(got.profile).eggReady).toBe(false);
    expect(collectEgg(got.profile).collected).toBe(false);
    // Giving it counts like fruit: one giving point, never learning points.
    const given = giveBasket(got.profile, "neighbors");
    expect(given.given).toBe(1);
    expect(given.profile.points).toBe(p.points);
  });
});
