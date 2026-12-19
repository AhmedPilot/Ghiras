import { expect, test } from "@playwright/test";
import { startAsGuest } from "./helpers";

test("the Mushaf opens from the Quran page, turns pages and jumps to a surah", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/quran/");
  await page.getByTestId("open-mushaf").click();
  await expect(page).toHaveURL(/\/quran\/mushaf\/#p=1$/);
  const img = page.getByTestId("mushaf-page");
  await expect(img).toHaveAttribute("src", "/mushaf/001.webp");
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await page.getByTestId("mushaf-next").click();
  await expect(img).toHaveAttribute("src", "/mushaf/002.webp");
  await expect(page.getByTestId("mushaf-where")).toContainText("البقرة");
  await page.keyboard.press("ArrowLeft");
  await expect(img).toHaveAttribute("src", "/mushaf/003.webp");
  await page.getByTestId("mushaf-surah").selectOption("114");
  await expect(page.getByTestId("mushaf-where")).toContainText("الناس");
  await page.reload();
  await expect(page.getByTestId("mushaf-where")).toContainText("الناس");
});
