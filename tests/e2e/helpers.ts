import { expect, type Page } from "@playwright/test";

export const ROUTES = [
  "/", "/onboarding/", "/profiles/", "/home/", "/learn/", "/prayer/", "/prayer/why-we-pray/", "/wudu/", "/wudu/wudu-steps/",
  "/quran/", "/quran/112/", "/quran/mushaf/", "/stories/", "/stories/yunus/", "/cards/", "/cards/hadith-01/", "/akhlaq/", "/akhlaq/found-money/", "/adhkar/", "/games/",
  "/games/who-am-i/", "/games/memory-cards/", "/garden/", "/challenges/", "/achievements/", "/family/", "/parents/",
  "/favorites/", "/settings/", "/about/", "/sources/", "/privacy/", "/offline/",
];

/** Starts as a guest so app pages have an active profile. */
export async function startAsGuest(page: Page) {
  await page.goto("/onboarding/");
  await page.getByTestId("guest-button").click();
  await expect(page).toHaveURL(/\/home\/$/);
  await expect(page.getByTestId("greeting")).toBeVisible();
}

export async function noHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(1);
}

export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}
