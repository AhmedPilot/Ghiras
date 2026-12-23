import { expect, test } from "@playwright/test";
import { startAsGuest } from "./helpers";

async function earnWater(page: import("@playwright/test").Page) {
  await page.goto("/akhlaq/found-money/");
  await page.getByRole("button", { name: /أعطيه للمعلم/ }).click();
  await expect(page.getByTestId("header-points")).toContainText("10");
}

test("planting a seed persists after reload", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/garden/");
  await page.getByTestId("palette-flower-orange").click();
  await page.getByTestId("slot-0").click();
  await expect(page.getByTestId("slot-0")).toHaveAccessibleName(/بذرة/);
  await expect(page.getByTestId("garden-message")).toContainText("زرعت");
  await page.reload();
  await expect(page.getByTestId("slot-0")).toHaveAccessibleName(/بذرة/);
  await expect(page.getByTestId("garden-level")).toContainText("بذرة");
});

test("rain with no water explains how to earn it, and locked plots explain themselves", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/garden/");
  await page.getByTestId("palette-flower-orange").click();
  await page.getByTestId("slot-0").click();
  await page.getByTestId("rain-button").click();
  await expect(page.getByTestId("garden-message")).toContainText("نفد الماء");
  await page.getByTestId("slot-23").click();
  await expect(page.getByTestId("garden-message")).toContainText("مغلق");
});

test("rain from learning waters the whole garden, and plants grow after their timer", async ({ page }) => {
  await page.clock.install();
  await startAsGuest(page);
  await earnWater(page);
  await page.goto("/garden/");
  await expect(page.getByTestId("water-count")).toContainText("1");
  await page.getByTestId("palette-flower-orange").click();
  await page.getByTestId("slot-0").click();
  await page.getByTestId("slot-1").click();
  await expect(page.getByTestId("thirsty-count")).toContainText("نبتتان");
  await page.getByTestId("rain-button").click();
  await expect(page.getByTestId("rain")).toBeAttached();
  await expect(page.getByTestId("garden-message")).toContainText("نزل المطر");
  await expect(page.getByTestId("slot-0")).toHaveAttribute("data-state", "growing");
  await expect(page.getByTestId("slot-1")).toHaveAttribute("data-state", "growing");
  await expect(page.getByTestId("water-count")).toContainText("0");
  // The rain keeps falling while the plants grow, and stops when their timer ends.
  // Rain falls over each growing bed on its own.
  await expect(page.locator("[data-bed-rain]")).toHaveCount(2);
  await page.clock.fastForward("20:00");
  await expect(page.getByTestId("rain")).toBeAttached();
  await page.clock.fastForward("10:05");
  await expect(page.getByTestId("slot-0")).toHaveAttribute("data-state", "thirsty");
  await expect(page.getByTestId("rain")).toHaveCount(0);
  await expect(page.getByTestId("slot-0")).toHaveAccessibleName(/نبتة صغيرة/);
  await expect(page.getByTestId("garden-message")).toContainText("كبرت");
});

test("the farm: play with بندق, feed him once a day, feed the hens and collect the egg into the basket", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/garden/");
  await expect(page.getByTestId("farm-yard")).toBeVisible();
  await page.getByTestId("farm-dog").click();
  await expect(page.getByTestId("farm-bubble")).toBeVisible();
  await page.getByTestId("feed-dog").click();
  await expect(page.getByTestId("garden-message")).toContainText("أطعمت بندق");
  await page.getByTestId("feed-dog").click();
  await expect(page.getByTestId("garden-message")).toContainText("شبعان");
  await page.getByTestId("feed-chickens").click();
  await expect(page.getByTestId("farm-egg")).toBeAttached();
  await expect(page.getByTestId("feed-chickens")).toContainText("اجمع البيضة");
  await page.getByTestId("farm-coop").click();
  await expect(page.getByTestId("garden-message")).toContainText("جمعت بيضة");
  await expect(page.getByTestId("farm-egg")).toHaveCount(0);
  await expect(page.getByText(/بيضة|بيضات/).first()).toBeVisible();
  // Saved on this device: still fed after a reload.
  await page.reload();
  await page.getByTestId("feed-chickens").click();
  await expect(page.getByTestId("garden-message")).toContainText("أكل حَبّه اليوم");
});
