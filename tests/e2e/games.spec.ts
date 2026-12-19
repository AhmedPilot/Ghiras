import { expect, test, type Page } from "@playwright/test";
import { collectErrors, gameResult as result, gameSection as section, playByChoosing, startAsGuest } from "./helpers";

/**
 * Plays every single-player game to its result screen, the way a child could:
 * wrong answers are allowed, so the player just keeps choosing until a round
 * moves on. Memory and ordering get small solvers because guessing is slow.
 */

/** Flips pairs until every card is matched (a mismatch turns back after 0.9 s). */
async function solveMemory(page: Page) {
  const cards = section(page).locator("button[aria-label]");
  const total = await cards.count();
  for (let i = 0; i < total; i++) {
    if (await result(page).isVisible()) return;
    for (let j = i + 1; j < total; j++) {
      if (await result(page).isVisible()) return;
      if ((await cards.nth(i).getAttribute("aria-label")) !== "بطاقة مقلوبة") break;
      if ((await cards.nth(j).getAttribute("aria-label")) !== "بطاقة مقلوبة") continue;
      await cards.nth(i).click();
      await cards.nth(j).click();
      // Either they stay open (a match) or both turn back face down.
      await expect(cards.nth(j)).toBeEnabled({ timeout: 3000 }).catch(() => undefined);
      await page.waitForTimeout(1000);
      if (await result(page).isVisible()) return;
      if ((await cards.nth(i).getAttribute("aria-label")) !== "بطاقة مقلوبة") break;
    }
  }
  await expect(result(page)).toBeVisible();
}

/** Finds the right card for each position using the green ticks after «تحقق». */
async function solveOrdering(page: Page) {
  const sec = section(page);
  for (let round = 0; round < 10; round++) {
    if (await result(page).isVisible()) return;
    const placed = sec.getByTestId("order-answer").locator("li button");
    const pool = sec.getByTestId("order-pool").locator("button");
    const size = (await placed.count()) + (await pool.count());
    const solved = sec.getByText(/ترتيب صحيح/);
    for (let pos = 0; pos < size && !(await solved.isVisible()); pos++) {
      const candidates = await pool.allInnerTexts();
      for (const text of candidates) {
        await pool.getByText(text, { exact: true }).click();
        while (await pool.count()) await pool.first().click();
        await sec.getByRole("button", { name: "تحقق", exact: true }).click();
        if (await solved.isVisible()) break;
        const right = await placed.nth(pos).evaluate((el) => el.classList.contains("border-leaf"));
        // Send back everything after the confirmed prefix, keeping the candidate if it was right.
        const keep = right ? pos + 1 : pos;
        while ((await placed.count()) > keep) await sec.getByRole("button", { name: /تراجع/ }).click();
        if (right) break;
      }
    }
    if (await result(page).isVisible()) return;
    await sec.getByRole("button", { name: "التالي", exact: true }).click({ timeout: 5000 }).catch(() => undefined);
  }
  await expect(result(page)).toBeVisible();
}

const CHOOSING_GAMES = ["who-am-i", "missing-word", "spot-the-mistake", "knowledge-race", "divine-names", "makkah-journey", "seerah-treasure"];

for (const slug of CHOOSING_GAMES) {
  test(`${slug} can be played to the result screen`, async ({ page }) => {
    test.setTimeout(120_000);
    const errors = collectErrors(page);
    await startAsGuest(page);
    await page.goto(`/games/${slug}/`);
    await page.getByTestId("start-game").click();
    await playByChoosing(page);
    await expect(page.locator("main")).toContainText(/نقاط تعلم/);
    expect(errors).toEqual([]);
  });
}

test("memory-cards can be played to the result screen", async ({ page }) => {
  test.setTimeout(120_000);
  const errors = collectErrors(page);
  await startAsGuest(page);
  await page.goto("/games/memory-cards/");
  await page.getByRole("button", { name: "سهل" }).click();
  await page.getByTestId("start-game").click();
  await solveMemory(page);
  expect(errors).toEqual([]);
});

test("order-events can be played to the result screen", async ({ page }) => {
  test.setTimeout(120_000);
  const errors = collectErrors(page);
  await startAsGuest(page);
  await page.goto("/games/order-events/");
  await page.getByTestId("start-game").click();
  await solveOrdering(page);
  expect(errors).toEqual([]);
});

test("replaying a game the same day gives no extra points", async ({ page }) => {
  test.setTimeout(120_000);
  await startAsGuest(page);
  await page.goto("/games/who-am-i/");
  await page.getByTestId("start-game").click();
  await playByChoosing(page);
  await page.goto("/home/");
  const before = await page.getByTestId("points").innerText();
  await page.goto("/games/who-am-i/");
  await page.getByTestId("start-game").click();
  await playByChoosing(page);
  await expect(page.locator("main")).toContainText("اللعب للمتعة والمراجعة");
  await page.goto("/home/");
  await expect(page.getByTestId("points")).toHaveText(before);
});
