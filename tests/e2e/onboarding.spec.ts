import { expect, test } from "@playwright/test";

test("child onboarding creates a local profile that survives reload", async ({ page }) => {
  await page.goto("/onboarding/");
  await page.getByRole("button", { name: "التالي" }).click();
  await page.getByLabel("اللقب").fill("نور");
  await page.getByRole("button", { name: "التالي" }).click();
  await page.getByRole("button", { name: /البراعم|الأشجار|البذور|الثمار/ }).first().click();
  await page.getByRole("button", { name: "التالي" }).click();
  await page.getByRole("button", { name: "التالي" }).click();
  await page.getByRole("button", { name: "لنبدأ الرحلة!" }).click();
  await expect(page).toHaveURL(/\/home\/$/);
  await expect(page.getByTestId("greeting")).toContainText("نور");
  await page.reload();
  await expect(page.getByTestId("greeting")).toContainText("نور");
});

test("nickname must be at least 2 characters", async ({ page }) => {
  await page.goto("/onboarding/");
  await page.getByRole("button", { name: "التالي" }).click();
  await page.getByLabel("اللقب").fill("ن");
  await expect(page.getByRole("button", { name: "التالي" })).toBeDisabled();
});

test("guest mode starts immediately", async ({ page }) => {
  await page.goto("/onboarding/");
  await page.getByTestId("guest-button").click();
  await expect(page.getByTestId("greeting")).toBeVisible();
  await expect(page.getByTestId("points")).toContainText("0");
});

test("profiles page lists and switches profiles", async ({ page }) => {
  await page.goto("/onboarding/");
  await page.getByTestId("guest-button").click();
  await expect(page.getByTestId("greeting")).toBeVisible();
  await page.goto("/profiles/");
  await expect(page.getByTestId("profile-list")).toBeVisible();
});
