import { expect, test } from "@playwright/test";

test("family challenge with 2 players reaches the final scoreboard", async ({ page }) => {
  await page.goto("/family/");
  await page.getByRole("button", { name: "1", exact: true }).click().catch(() => undefined);
  await page.getByTestId("family-start").click();
  for (let i = 0; i < 20; i++) {
    if (await page.getByTestId("family-final").isVisible()) break;
    await page.getByRole("button", { name: "جاهز!" }).click();
    await page.locator("main .grid button").first().click();
    await page.getByRole("button", { name: /الدور التالي|النتائج/ }).click();
    await expect(page.getByTestId("family-final").or(page.getByRole("button", { name: "جاهز!" }))).toBeVisible();
  }
  await expect(page.getByTestId("family-final")).toBeVisible();
});

test("player count is limited to 2–6", async ({ page }) => {
  await page.goto("/family/");
  await expect(page.getByRole("button", { name: "إزالة لاعب" })).toBeDisabled();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "إضافة لاعب" }).click();
  await expect(page.getByRole("button", { name: "إضافة لاعب" })).toBeDisabled();
});
