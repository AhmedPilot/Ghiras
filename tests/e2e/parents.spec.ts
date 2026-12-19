import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { startAsGuest } from "./helpers";

test("export, corrupted import, valid import and delete with confirmation", async ({ page }, info) => {
  await startAsGuest(page);
  await page.goto("/akhlaq/found-money/");
  await page.getByRole("button", { name: /أعطيه للمعلم/ }).click();
  await expect(page.getByTestId("header-points")).toContainText("10");
  await page.goto("/parents/");

  const download = page.waitForEvent("download");
  await page.getByTestId("export-btn").click();
  const file = await (await download).path();
  const backup = readFileSync(file, "utf8");
  expect(JSON.parse(backup).format).toBe("ghiras-backup");
  await expect(page.getByTestId("parent-status")).toContainText("تم تصدير");

  // Corrupted file: nothing changes.
  await page.getByTestId("import-input").setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from('{"format":"ghiras-backup","profiles":[{"id":1}]}') });
  await expect(page.getByTestId("parent-status")).toContainText("تالف");
  await page.getByTestId("import-input").setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("not json") });
  await expect(page.getByTestId("parent-status")).toContainText("JSON");

  // Wipe, then restore from the exported file.
  await page.getByRole("button", { name: /حذف جميع البيانات|حذف كل البيانات/ }).click();
  await page.getByTestId("confirm-btn").click();
  await expect(page.getByTestId("parent-status")).toContainText("تم حذف جميع البيانات");
  await page.getByTestId("import-input").setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: Buffer.from(backup) });
  await page.getByTestId("confirm-btn").click();
  await expect(page.getByTestId("parent-status")).toContainText("تمت استعادة");
  await expect(page.getByTestId("report-stats")).toBeVisible();
  info.annotations.push({ type: "backup-bytes", description: String(backup.length) });

  // Delete one profile (needs confirmation).
  await page.locator('[data-testid^="parent-profile-"]').first().getByRole("button", { name: /حذف/ }).click();
  await expect(page.getByTestId("confirm-btn")).toBeVisible();
  await page.getByTestId("confirm-btn").click();
  await expect(page.getByTestId("parent-status")).toContainText("تم حذف الملف");
});
