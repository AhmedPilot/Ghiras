import { expect, test } from "@playwright/test";
import { startAsGuest } from "./helpers";

test("completing a scenario awards points once, even after reload and replay", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/akhlaq/found-money/");
  await page.getByRole("button", { name: /أعطيه للمعلم/ }).click();
  await expect(page.getByTestId("header-points")).toContainText("10");
  await page.goto("/home/");
  await expect(page.getByTestId("points")).toContainText("10");

  await page.goto("/akhlaq/found-money/");
  await page.getByRole("button", { name: /أعطيه للمعلم/ }).click();
  await expect(page.getByRole("button", { name: /أعطيه للمعلم/ })).toBeVisible();
  await page.waitForTimeout(500);
  await page.reload();
  await page.goto("/home/");
  await expect(page.getByTestId("points")).toContainText("10");
});

test("a wrong choice gets gentle feedback, not punishment", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/akhlaq/found-money/");
  await page.getByRole("button", { name: /آخذه وأشتري/ }).click();
  await expect(page.locator("body")).toContainText("لنفكر");
  await page.waitForTimeout(300);
  await page.goto("/home/");
  await expect(page.getByTestId("points")).toContainText("0");
});

test("a game can be played to the result screen and rewards once per day", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/games/knowledge-race/");
  await page.getByTestId("start-game").click();
  await page.getByRole("button", { name: "انطلق!" }).click();
  for (let i = 0; i < 30 && !(await page.getByTestId("game-result").isVisible()); i++) {
    await page.locator("main section .grid button").first().click();
    await page.getByRole("button", { name: "التالي" }).click();
    // The result screen appears after the award is saved; wait for either outcome.
    await expect(page.getByTestId("game-result").or(page.locator("main section .grid button").first())).toBeVisible();
  }
  await expect(page.getByTestId("game-result")).toBeVisible();
  await page.goto("/home/");
  await expect(page.getByTestId("points")).toContainText("10");
});

test("Quran page never offers synthetic recitation", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/quran/112/");
  await expect(page.locator("main")).toContainText("التلاوة الصوتية غير متاحة");
  await expect(page.locator("audio")).toHaveCount(0);
});
