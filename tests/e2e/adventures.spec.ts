import { expect, test, type Page } from "@playwright/test";
import { collectErrors, startAsGuest } from "./helpers";

/**
 * The five movement games, played with real keyboard, mouse and button input. The test build exposes
 * a read-only view of the scene (window.__adventure.state) so the test can see where to go; it never
 * moves the player itself. Production builds do not contain the hook.
 */

type Cell = { x: number; y: number };
type AnyState = Record<string, unknown> & {
  finished?: boolean;
  score?: number;
};

const state = <T = AnyState>(page: Page) =>
  page.evaluate(
    () =>
      (
        window as unknown as { __adventure?: { state: () => unknown } }
      ).__adventure?.state() ?? null,
  ) as Promise<T | null>;

async function open(page: Page, id: string) {
  await page.goto(`/games/play/${id}/`);
  await expect(page.getByTestId("adventure")).toHaveAttribute(
    "data-phase",
    "intro",
  );
}

/** First visit: العب الآن -> tutorial -> متابعة -> playing. */
async function startFirstTime(page: Page, id: string) {
  await open(page, id);
  await expect(page.getByTestId("adv-listen")).toBeVisible();
  await page.getByTestId("adv-play").click();
  await expect(page.getByTestId("adv-tutorial")).toBeVisible();
  await page.getByTestId("adv-tutorial-go").click();
  await waitPlaying(page);
}

async function waitPlaying(page: Page) {
  await expect(page.getByTestId("adventure")).toHaveAttribute(
    "data-phase",
    "playing",
    { timeout: 20_000 },
  );
  await page.waitForFunction(
    () => !!(window as unknown as { __adventure?: unknown }).__adventure,
  );
}

async function points(page: Page) {
  return page.evaluate(async () => {
    const req = indexedDB.open("ghiras");
    const db: IDBDatabase = await new Promise(
      (r, j) => (
        (req.onsuccess = () => r(req.result)),
        (req.onerror = () => j(req.error))
      ),
    );
    const tx = db.transaction("profiles", "readonly");
    const all: {
      points: number;
      completed: Record<string, unknown>;
      adventures?: Record<string, { completed: string[] }>;
    }[] = await new Promise((r) => {
      const q = tx.objectStore("profiles").getAll();
      q.onsuccess = () => r(q.result);
    });
    db.close();
    return {
      points: all[0]?.points ?? 0,
      adventures: all[0]?.adventures ?? {},
      ledger: Object.keys(all[0]?.completed ?? {}).filter((k) =>
        k.startsWith("adv:"),
      ),
    };
  });
}

async function key(page: Page, dir: string) {
  const map: Record<string, string> = {
    up: "ArrowUp",
    down: "ArrowDown",
    left: "ArrowLeft",
    right: "ArrowRight",
  };
  await page.keyboard.press(map[dir]);
}

const dirBetween = (a: Cell, b: Cell) =>
  b.x > a.x ? "right" : b.x < a.x ? "left" : b.y > a.y ? "down" : "up";

/** Canvas point from game coordinates (960x640 logical canvas, scaled to fit). */
async function canvasPoint(page: Page, x: number, y: number) {
  const box = (await page
    .locator('[data-testid="adv-canvas"] canvas')
    .boundingBox())!;
  return {
    x: box.x + (x / 960) * box.width,
    y: box.y + (y / 640) * box.height,
  };
}


/** Gives the guest profile saved progress in a game (as if earlier stages were played), then reloads. */
async function seedProgress(
  page: Page,
  gameId: string,
  completed: string[],
  plays: number,
) {
  await page.evaluate(
    async ({ gameId, completed, plays }) => {
      const req = indexedDB.open("ghiras");
      const db: IDBDatabase = await new Promise(
        (r, j) => (
          (req.onsuccess = () => r(req.result)),
          (req.onerror = () => j(req.error))
        ),
      );
      const store = db.transaction("profiles", "readwrite").objectStore("profiles");
      const all: Record<string, unknown>[] = await new Promise((r) => {
        const q = store.getAll();
        q.onsuccess = () => r(q.result);
      });
      const p = all[0] as { adventures?: Record<string, unknown> };
      p.adventures = {
        ...(p.adventures ?? {}),
        [gameId]: {
          stage: completed.length,
          completed,
          bestScore: 0,
          stageBest: {},
          tutorialDone: true,
          lastPlayedAt: 0,
          plays,
        },
      };
      await new Promise((r) => (store.put(p).onsuccess = r));
      db.close();
    },
    { gameId, completed, plays },
  );
}

async function expectStageDone(page: Page) {
  await expect(page.getByTestId("adv-done")).toBeVisible({ timeout: 30_000 });
}

/* ---------- رحلة الثلاثين جزءًا ---------- */

type QJ = {
  target: number;
  collected: number[];
  body: Cell[];
  route: Cell[] | null;
  done: boolean;
  finished: boolean;
  moving: boolean;
};

/** Steers the caterpillar with the arrow keys along the route to the numbered flower it needs. */
async function collectNext(
  page: Page,
  until: (s: QJ) => boolean,
  maxMs = 60_000,
) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const s = (await state<QJ>(page))!;
    if (until(s)) return s;
    if (s.route && s.route.length > 1) {
      const d = dirBetween(s.route[0], s.route[1]);
      await key(page, d);
      await page
        .waitForFunction(
          (h) => {
            const st = (
              window as unknown as { __adventure: { state: () => QJ } }
            ).__adventure.state();
            return st.body[0].x !== h.x || st.body[0].y !== h.y || st.finished;
          },
          s.body[0],
          { timeout: 3000 },
        )
        .catch(() => {});
    } else await page.waitForTimeout(150);
  }
  throw new Error("caterpillar did not reach its goal in time");
}

test.describe("رحلة الثلاثين جزءًا", () => {
  test.setTimeout(150_000);

  test("tutorial, collect in order, refresh and continue, finish with the butterfly, rewards once", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await startAsGuest(page);
    await startFirstTime(page, "quran-journey");
    const s0 = (await state<QJ>(page))!;
    expect(s0.target).toBe(1);
    await expect(page.getByTestId("adv-goal")).toContainText("1");

    await collectNext(page, (s) => s.collected.length >= 2);
    // Refresh in the middle of the stage: progress comes back from IndexedDB.
    await page.waitForTimeout(500);
    await page.reload();
    await expect(page.getByTestId("adv-continue")).toBeVisible();
    await page.getByTestId("adv-continue").click();
    await waitPlaying(page);
    const restored = (await state<QJ>(page))!;
    expect(restored.collected).toEqual([1, 2]);
    expect(restored.target).toBe(3);

    const before = await points(page);
    await collectNext(page, (s) => s.finished);
    await expectStageDone(page);
    await expect(page.getByTestId("adv-reward")).toBeVisible();
    const after = await points(page);
    expect(after.points).toBeGreaterThan(before.points);
    expect(after.adventures["quran-journey"].completed).toContain("l1");

    // Playing the same stage again pays nothing twice.
    await page.getByTestId("adv-again").click();
    await waitPlaying(page);
    await collectNext(page, (s) => s.finished);
    await expectStageDone(page);
    await expect(page.getByTestId("adv-no-reward")).toBeVisible();
    const again = await points(page);
    expect(again.points).toBe(after.points);
    expect(new Set(again.ledger).size).toBe(again.ledger.length);

    // The dashboard offers to continue the game.
    await page.goto("/home/");
    await expect(page.getByTestId("continue-adventure")).toContainText(
      "رحلة الثلاثين جزءًا",
    );
    expect(errors).toEqual([]);
  });
});

/* ---------- متاهة المسجد ---------- */

type MM = { pos: Cell; wuduDone: boolean; finished: boolean; path: Cell[] };

async function walkMaze(page: Page) {
  for (let i = 0; i < 300; i++) {
    const s = (await state<MM>(page))!;
    if (s.finished) return;
    if (s.path.length < 2) {
      await page.waitForTimeout(100);
      continue;
    }
    await key(page, dirBetween(s.path[0], s.path[1]));
    await page.waitForFunction(
      (p) => {
        const st = (
          window as unknown as { __adventure: { state: () => MM } }
        ).__adventure.state();
        return st.pos.x !== p.x || st.pos.y !== p.y || st.finished;
      },
      s.pos,
      { timeout: 2000 },
    );
  }
  throw new Error("did not reach the mosque");
}

test.describe("متاهة المسجد", () => {
  test.setTimeout(120_000);

  test("walks to the wudu area then the mosque by keyboard, pause and resume, rewards once", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await startAsGuest(page);
    await startFirstTime(page, "mosque-maze");
    // Hammering an arrow into a hedge never moves the child into it (owner bug report).
    const atStart = (await state<MM & { sprite: Cell; cellCentre: Cell }>(
      page,
    ))!;
    for (let i = 0; i < 20; i++)
      await page.keyboard.press("ArrowLeft", { delay: 10 });
    await page.waitForTimeout(400);
    const afterWall = (await state<MM & { sprite: Cell; cellCentre: Cell }>(
      page,
    ))!;
    expect(afterWall.pos).toEqual(atStart.pos);
    expect(afterWall.sprite).toEqual({
      x: Math.round(afterWall.cellCentre.x),
      y: Math.round(afterWall.cellCentre.y),
    });
    // A few steps, then pause/resume keeps the place.
    for (let i = 0; i < 3; i++) {
      const s = (await state<MM>(page))!;
      await key(page, dirBetween(s.path[0], s.path[1]));
      await page.waitForTimeout(150);
    }
    const mid = (await state<MM>(page))!;
    await page.getByTestId("adv-pause").click();
    await expect(page.getByTestId("adv-resume")).toBeVisible();
    await expect(page.getByTestId("adv-restart")).toBeVisible();
    await expect(page.getByTestId("adv-city")).toBeVisible();
    await page.getByTestId("adv-resume").click();
    await waitPlaying(page);
    expect((await state<MM>(page))!.pos).toEqual(mid.pos);

    await walkMaze(page);
    const st = (await state<MM>(page))!;
    expect(st.wuduDone).toBe(true);
    await expectStageDone(page);
    await expect(page.getByTestId("adv-reward")).toBeVisible();

    await page.getByTestId("adv-again").click();
    await waitPlaying(page);
    await walkMaze(page);
    await expectStageDone(page);
    await expect(page.getByTestId("adv-no-reward")).toBeVisible();
    expect(errors).toEqual([]);
  });
});

/* ---------- سباق الأخلاق ---------- */

type RN = {
  lane: number;
  waitingAt: string | null;
  finished: boolean;
  helped: string[];
  stage: { interactions: { lane: number; activityId: string; part: number }[] };
  choice: { options: { right: boolean; x: number; y: number }[]; focus: number } | null;
  chosen: boolean;
  friends: string[];
  items: { key: string; x: number; y: number }[];
  boxes: { key: string; x: number; y: number }[];
  hearts: number;
};

test.describe("سباق الأخلاق", () => {
  test.setTimeout(120_000);

  test("stops at the kindness scene, helps with the on-screen buttons, refresh restores distance", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await startAsGuest(page);
    await startFirstTime(page, "good-deeds-runner");
    await expect(page.getByTestId("adv-controls")).toBeVisible();
    await page.waitForFunction(
      () =>
        (
          window as unknown as { __adventure: { state: () => RN } }
        ).__adventure.state().waitingAt !== null,
      null,
      { timeout: 30_000 },
    );
    const s = (await state<RN>(page))!;
    const want = s.stage.interactions[0].lane;
    // On-screen lane buttons (aria labels), then the help button.
    for (let lane = s.lane; lane !== want; lane += want > lane ? 1 : -1) {
      await page
        .getByRole("button", {
          name: want > lane ? "يمين" : "يسار",
          exact: true,
        })
        .dispatchEvent("pointerdown");
      await page.waitForTimeout(200);
    }
    await page
      .getByRole("button", { name: "ساعد", exact: true })
      .dispatchEvent("pointerdown");
    await page.waitForFunction(
      () =>
        (
          window as unknown as { __adventure: { state: () => RN } }
        ).__adventure.state().helped.length === 1,
    );
    await page.waitForTimeout(1500);
    await page.reload();
    await page.getByTestId("adv-continue").click();
    await waitPlaying(page);
    expect((await state<RN>(page))!.helped.length).toBe(1);
    await page.waitForFunction(
      () =>
        (
          window as unknown as { __adventure: { state: () => RN } }
        ).__adventure.state().finished,
      null,
      { timeout: 40_000 },
    );
    await expectStageDone(page);
    await expect(page.getByTestId("adv-reward")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("drag and drop: carries the branch off the road, the daf rhythm can be switched off", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await startAsGuest(page);
    await startFirstTime(page, "good-deeds-runner");
    await expect(page.getByTestId("adv-music")).toHaveAttribute("aria-pressed", "true");
    await page.getByTestId("adv-music").click();
    await expect(page.getByTestId("adv-music")).toHaveAttribute("aria-pressed", "false");
    await page.waitForFunction(
      () =>
        (window as unknown as { __adventure: { state: () => RN } }).__adventure.state()
          .waitingAt !== null,
      null,
      { timeout: 30_000 },
    );
    const s = (await state<RN>(page))!;
    const item = s.items[0];
    const from = await canvasPoint(page, item.x, item.y);
    // A drop on the road is not enough: a gentle hint, nothing helped yet.
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    const mid = await canvasPoint(page, 480, item.y - 40);
    await page.mouse.move(mid.x, mid.y, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(300);
    expect((await state<RN>(page))!.helped).toEqual([]);
    const again = (await state<RN>(page))!.items[0];
    const a = await canvasPoint(page, again.x, again.y);
    const off = await canvasPoint(page, 110, again.y);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(off.x, off.y, { steps: 12 });
    await page.mouse.up();
    await page.waitForFunction(
      () =>
        (window as unknown as { __adventure: { state: () => RN } }).__adventure.state()
          .helped.length === 1,
    );
    await page.waitForFunction(
      () =>
        (window as unknown as { __adventure: { state: () => RN } }).__adventure.state()
          .finished,
      null,
      { timeout: 40_000 },
    );
    await expectStageDone(page);
    expect(errors).toEqual([]);
  });

  test("level 2: friends run along, the kind choice is asked first, the neighbourhood grows", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await startAsGuest(page);
    await page.goto("/games/play/good-deeds-runner/");
    await seedProgress(
      page,
      "good-deeds-runner",
      ["remove-obstacle-1", "water-cat-1", "help-books-1", "recycle-1", "lost-item-1"],
      5,
    );
    await open(page, "good-deeds-runner");
    await expect(page.getByTestId("kind-hood")).toHaveAttribute("data-built", "5");
    await expect(page.getByTestId("kind-hood")).toHaveAttribute("data-flowers", "5");
    await page.getByRole("button", { name: /^المرحلة 6:/ }).click();
    await waitPlaying(page);
    expect((await state<RN>(page))!.friends).toEqual(["cat", "friend"]);
    await page.waitForFunction(
      () =>
        (window as unknown as { __adventure: { state: () => RN } }).__adventure.state()
          .waitingAt !== null,
      null,
      { timeout: 30_000 },
    );
    // The glowing scene is tapped: the choice opens instead of helping straight away.
    let s = (await state<RN>(page))!;
    const first = s.stage.interactions[0];
    const lx = [480 - 170, 480, 480 + 170][first.lane];
    let pt = await canvasPoint(page, lx, 520);
    await page.mouse.click(pt.x, pt.y);
    await page.waitForFunction(
      () =>
        !!(window as unknown as { __adventure: { state: () => RN } }).__adventure.state()
          .choice,
    );
    s = (await state<RN>(page))!;
    expect(s.helped).toEqual([]);
    // The gentle wrong option (keyboard), then the right one (touch).
    const wrong = s.choice!.options.findIndex((o) => !o.right);
    await page.keyboard.press(wrong === 0 ? "ArrowRight" : "ArrowLeft");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(300);
    s = (await state<RN>(page))!;
    expect(s.choice).not.toBeNull();
    expect(s.helped).toEqual([]);
    const right = s.choice!.options.find((o) => o.right)!;
    pt = await canvasPoint(page, right.x, right.y);
    await page.mouse.click(pt.x, pt.y);
    await page.waitForFunction(
      () =>
        (window as unknown as { __adventure: { state: () => RN } }).__adventure.state()
          .helped.length === 1,
    );
    expect((await state<RN>(page))!.chosen).toBe(true);
    // The second scene of the stage has no choice: the help button helps at once.
    for (let i = 0; i < 300; i++) {
      s = (await state<RN>(page))!;
      if (s.finished) break;
      if (s.waitingAt && !s.choice) {
        const it = s.stage.interactions.find(
          (x) => `${x.activityId}:${x.part}` === s.waitingAt,
        )!;
        pt = await canvasPoint(page, [310, 480, 650][it.lane], 520);
        await page.mouse.click(pt.x, pt.y);
      }
      await page.waitForTimeout(200);
    }
    await expectStageDone(page);
    await expect(page.getByTestId("adv-world-done")).toContainText("شجرة ظليلة");
    expect(errors).toEqual([]);
  });
});

/* ---------- رحلة الصلوات الخمس ---------- */

type SKI = {
  step: number;
  finished: boolean;
  islandBusy: boolean;
  islands: { x: number; y: number; right: boolean }[];
};
type SK = {
  collected: number;
  required: number;
  finished: boolean;
  balloon: Cell;
  stars: Cell[];
};

test.describe("رحلة الصلوات الخمس", () => {
  test.setTimeout(120_000);

  test("Fajr: steers the balloon with the mouse to collect exactly two stars", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await startAsGuest(page);
    await startFirstTime(page, "prayer-sky");
    const s0 = (await state<SK>(page))!;
    expect(s0.required).toBe(2);
    await expect(page.getByTestId("adv-slots")).toBeVisible();
    for (let i = 0; i < 400; i++) {
      const s = (await state<SK>(page))!;
      if (s.finished) break;
      const next = s.stars
        .filter((st) => st.x < s.balloon.x + 30)
        .sort((a, b) => b.x - a.x)[0];
      if (next) {
        const p = await canvasPoint(page, 760, Math.min(570, next.y + 30));
        await page.mouse.click(p.x, p.y);
      }
      await page.waitForTimeout(150);
    }
    const end = (await state<SK>(page))!;
    expect(end.collected).toBe(2);
    await expectStageDone(page);
    await expect(page.getByTestId("adv-reward")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("islands quiz: a wrong island is corrected gently, the right ones light the lanterns", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await startAsGuest(page);
    await page.goto("/games/play/prayer-sky/");
    const ids = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
    await seedProgress(
      page,
      "prayer-sky",
      ["a", "b", "c"].flatMap((m) => ids.map((p) => `${m}-${p}`)),
      15,
    );
    await open(page, "prayer-sky");
    await expect(page.getByTestId("sky-album")).toHaveAttribute("data-lit", "5");
    await page.getByRole("button", { name: /^المرحلة 16:/ }).click();
    await waitPlaying(page);
    let wrongDone = false;
    for (let i = 0; i < 400; i++) {
      const s = (await state<SKI>(page))!;
      if (s.finished) break;
      const arrived = s.islands.length && Math.abs(s.islands[0].x - 560) < 4;
      if (arrived && !s.islandBusy) {
        const pick = wrongDone
          ? s.islands.find((x) => x.right)!
          : s.islands.find((x) => !x.right)!;
        const before = s.step;
        const pt = await canvasPoint(page, 560, pick.y);
        await page.mouse.click(pt.x, pt.y);
        if (!wrongDone) {
          await page.waitForTimeout(900);
          expect((await state<SKI>(page))!.step).toBe(before);
          wrongDone = true;
          // Float back out before choosing again.
          const back = await canvasPoint(page, 860, pick.y);
          await page.mouse.click(back.x, back.y);
          await page.waitForTimeout(1600);
        } else await page.waitForTimeout(600);
      } else await page.waitForTimeout(150);
    }
    const end = (await state<SKI>(page))!;
    expect(end.step).toBe(2);
    await expectStageDone(page);
    await expect(page.getByTestId("adv-world-done")).toContainText("الفجر");
    expect(errors).toEqual([]);
  });

  test("the whole day: five islands from Fajr to Isha, then the crescent", async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const errors = collectErrors(page);
    await startAsGuest(page);
    await page.goto("/games/play/prayer-sky/");
    const ids = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
    const done = [
      ...ids.map((p) => `a-${p}`),
      ...ids.map((p) => `b-${p}`),
      ...ids.map((p) => `c-${p}`),
      ...ids.map((p) => `q-${p}`),
      "o-1",
      "o-2",
    ];
    await seedProgress(page, "prayer-sky", done, 22);
    await open(page, "prayer-sky");
    await page.getByRole("button", { name: /^المرحلة 23:/ }).click();
    await waitPlaying(page);
    const seen = new Set<string>();
    for (let i = 0; i < 1200; i++) {
      const s = (await state<SK & { prayer: string }>(page))!;
      seen.add(s.prayer);
      if (s.finished) break;
      const next = s.stars
        .filter((st) => st.x < s.balloon.x + 30 && st.x > -40)
        .sort((a, b) => b.x - a.x)[0];
      if (next) {
        const p = await canvasPoint(page, 760, Math.min(570, next.y + 30));
        await page.mouse.click(p.x, p.y);
      }
      await page.waitForTimeout(150);
    }
    expect([...seen]).toEqual(ids);
    await expectStageDone(page);
    await expect(page.getByTestId("adv-world-done")).toContainText("الهلال");
    expect(errors).toEqual([]);
  });
});


/* ---------- بطل الوضوء ---------- */

type WD = {
  stepIndex: number;
  rects: { x: number; y: number; w: number; h: number }[];
  tapOpen: boolean;
  finished: boolean;
  closing: boolean;
  coverage: number;
};

test.describe("بطل الوضوء", () => {
  test.setTimeout(150_000);

  test("opens the tap, washes each area by dragging and with the hold button, closes the tap", async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await startAsGuest(page);
    await startFirstTime(page, "wudu-hero");
    await page.getByTestId("adv-tap").dispatchEvent("pointerdown");
    await page.getByTestId("adv-tap").dispatchEvent("pointerup");
    await page.waitForFunction(
      () =>
        (
          window as unknown as { __adventure: { state: () => WD } }
        ).__adventure.state().tapOpen,
    );
    for (let i = 0; i < 12; i++) {
      const s = (await state<WD>(page))!;
      if (s.closing || s.finished) break;
      if (i % 2 === 0) {
        // Drag over every part of the glowing area.
        for (const r of s.rects) {
          for (let row = 0; row < 6; row++) {
            const y = r.y + ((row + 0.5) / 6) * r.h;
            const a = await canvasPoint(page, r.x + 2, y);
            const b = await canvasPoint(page, r.x + r.w - 2, y);
            await page.mouse.move(a.x, a.y);
            await page.mouse.down();
            await page.mouse.move(b.x, b.y, { steps: 8 });
            await page.mouse.up();
          }
        }
      } else {
        // The accessible alternative: hold «اغسل».
        await page.getByTestId("adv-wash").dispatchEvent("pointerdown");
        await page.waitForFunction(
          (n) =>
            (
              window as unknown as { __adventure: { state: () => WD } }
            ).__adventure.state().stepIndex > n,
          s.stepIndex,
          { timeout: 10_000 },
        );
        await page.getByTestId("adv-wash").dispatchEvent("pointerup");
      }
      await page.waitForFunction(
        (n) =>
          (
            window as unknown as { __adventure: { state: () => WD } }
          ).__adventure.state().stepIndex > n,
        s.stepIndex,
        { timeout: 10_000 },
      );
    }
    expect((await state<WD>(page))!.closing).toBe(true);
    await page.getByTestId("adv-tap").dispatchEvent("pointerdown");
    await expectStageDone(page);
    await expect(page.getByTestId("adv-reward")).toBeVisible();
    expect(errors).toEqual([]);
  });
});

/* ---------- مدينة الألعاب ---------- */

test("Games City shows the five adventure cards with play buttons @layout", async ({
  page,
}) => {
  await startAsGuest(page);
  await page.goto("/games/");
  for (const id of [
    "quran-journey",
    "mosque-maze",
    "good-deeds-runner",
    "prayer-sky",
    "wudu-hero",
  ])
    await expect(page.getByTestId(`adventure-${id}`)).toBeVisible();
  await expect(page.getByTestId("adventure-play-quran-journey")).toContainText(
    "العب الآن",
  );
});
