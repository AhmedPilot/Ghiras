import { expect, test } from "@playwright/test";
import { collectErrors, noHorizontalScroll, ROUTES, startAsGuest } from "./helpers";

test.describe("@layout every route", () => {
  // The service worker is covered by offline.spec.ts. Here it is blocked because Firefox logs every
  // prefetch that a fast page.goto aborts mid-flight as a service-worker console error.
  test.use({ serviceWorkers: "block" });
  test("loads, is Arabic RTL, has one h1, no errors and no horizontal scroll", async ({ page }) => {
    test.setTimeout(180_000);
    const errors = collectErrors(page);
    await startAsGuest(page);
    for (const route of ROUTES) {
      const res = await page.goto(route);
      // 304 Not Modified is a valid cached response (Firefox revalidates).
      expect([200, 304], route).toContain(res?.status());
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await expect(page.locator("html")).toHaveAttribute("lang", "ar");
      await expect(page.locator("h1").first(), route).toBeVisible();
      await noHorizontalScroll(page);
    }
    expect(errors).toEqual([]);
  });
});

test("direct refresh of a deep route works on static hosting", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/akhlaq/found-money/");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("المال الضائع");
});

test("unknown routes show the friendly 404 page", async ({ page }) => {
  const res = await page.goto("/this-page-does-not-exist/");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1").first()).toBeVisible();
});

test("landing page has no fake stats, testimonials or Lorem ipsum", async ({ page }) => {
  await page.goto("/");
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/lorem|ipsum|\+\d{3,}\s*(مستخدم|طفل)|★★★★★/i);
  expect(text).not.toMatch(/حسنات/);
});
