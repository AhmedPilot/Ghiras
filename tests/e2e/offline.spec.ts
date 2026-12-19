import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

test("app works offline after the first visit and shows the offline page for unknown routes", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Service-worker offline emulation is reliable in Chromium only");
  await page.goto("/home/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  // Wait for precache to finish.
  await expect.poll(async () => page.evaluate(async () => (await caches.keys()).length), { timeout: 30_000 }).toBeGreaterThan(0);
  await page.waitForTimeout(3000);

  await context.setOffline(true);
  await page.goto("/games/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("مدينة الألعاب");
  await expect(page.getByTestId("offline-indicator")).toBeVisible();
  await page.goto("/no-such-page/");
  await expect(page.locator("h1").first()).toContainText("غير متصل");
  await context.setOffline(false);
});
