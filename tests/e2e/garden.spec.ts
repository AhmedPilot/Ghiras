import { expect, test } from "@playwright/test";
import { startAsGuest } from "./helpers";

test("placing a garden item persists after reload", async ({ page }) => {
  await startAsGuest(page);
  await page.goto("/garden/");
  const palette = page.locator('[data-testid^="palette-"]:not([disabled])').first();
  await palette.click();
  await page.getByTestId("slot-0").click();
  await expect(page.getByTestId("slot-0")).not.toHaveAccessibleName(/فارغ/);
  await page.reload();
  await expect(page.getByTestId("slot-0")).not.toHaveAccessibleName(/فارغ/);
  await expect(page.getByTestId("garden-level")).toContainText("بذرة");
});
