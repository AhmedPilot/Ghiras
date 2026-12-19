import { expect, test } from "@playwright/test";
import { startAsGuest } from "./helpers";

test("the Mushaf opens from the Quran page, turns pages and jumps to a surah", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/quran/");
  await page.getByTestId("open-mushaf").click();
  await expect(page).toHaveURL(/\/quran\/mushaf\/#p=561$/);
  const img = page.getByTestId("mushaf-page");
  await expect(img).toHaveAttribute("src", "/mushaf/561.webp");
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByTestId("mushaf-where")).toContainText("التحريم");
  await page.getByTestId("mushaf-next").click();
  await expect(img).toHaveAttribute("src", "/mushaf/562.webp");
  await expect(page.getByTestId("mushaf-where")).toContainText("الملك");
  await page.keyboard.press("ArrowLeft");
  await expect(img).toHaveAttribute("src", "/mushaf/563.webp");
  await page.getByTestId("mushaf-surah").selectOption("114");
  await expect(img).toHaveAttribute("src", "/mushaf/604.webp");
  await expect(page.getByTestId("mushaf-where")).toContainText("الناس");
  await expect(page.getByTestId("mushaf-next")).toBeDisabled();
  await page.reload();
  await expect(page.getByTestId("mushaf-where")).toContainText("الناس");
});

test("the surah index links straight to the page of النبإ", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/quran/");
  await page.getByText(/فهرس السور/).click();
  await page.getByTestId("mushaf-surah-78").click();
  await expect(page.getByTestId("mushaf-page")).toHaveAttribute("src", "/mushaf/582.webp");
  await expect(page.getByTestId("mushaf-where")).toContainText("النبإ");
});
