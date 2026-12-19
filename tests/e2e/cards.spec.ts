import { expect, test } from "@playwright/test";
import { startAsGuest } from "./helpers";

test("a learning card shows its source, reveals the answer and gives points once", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/learn/");
  await page.getByRole("link", { name: /حكايات ودروس/ }).click();
  await expect(page).toHaveURL(/\/cards\/$/);
  await page.getByTestId("card-hadith-01").click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("الغضب");
  await expect(page.locator("footer")).toContainText("صحيح البخاري 6114");
  await page.getByTestId("show-answer").click();
  await expect(page.getByTestId("card-answer")).toBeVisible();
  await page.getByTestId("finish-card").click();
  await expect(page.getByTestId("header-points")).toContainText("10");
  await expect(page.getByTestId("card-done")).toBeVisible();
});

test("finishing a dhikr card gives no points", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/cards/dhikr-01/");
  await page.getByTestId("finish-card").click();
  await expect(page.getByTestId("card-done")).toBeVisible();
  await expect(page.getByTestId("header-points")).toContainText("0");
});
