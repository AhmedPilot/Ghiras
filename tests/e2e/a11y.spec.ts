import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { startAsGuest } from "./helpers";

const PAGES = ["/", "/home/", "/garden/", "/quran/112/", "/akhlaq/found-money/", "/games/", "/games/play/quran-journey/", "/family/", "/parents/", "/settings/", "/privacy/"];

test("no serious or critical axe violations (WCAG 2.2 AA rules)", async ({ page }) => {
  test.setTimeout(120_000);
  await startAsGuest(page);
  const problems: string[] = [];
  for (const p of PAGES) {
    await page.goto(p);
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    for (const v of r.violations.filter((v) => v.impact === "serious" || v.impact === "critical")) problems.push(`${p} ${v.id} (${v.nodes.length}): ${v.nodes[0]?.target}`);
  }
  expect(problems).toEqual([]);
});

test("keyboard users can skip to content", async ({ page }) => {
  await page.goto("/home/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "تخطَّ إلى المحتوى" })).toBeFocused();
});

test("reduced-motion setting is applied to the document", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/settings/");
  await page.getByRole("switch", { name: /الحركة|تقليل/ }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
});
