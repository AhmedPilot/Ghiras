import { expect, type Locator, type Page } from "@playwright/test";

export const ROUTES = [
  "/", "/onboarding/", "/profiles/", "/home/", "/learn/", "/prayer/", "/prayer/why-we-pray/", "/wudu/", "/wudu/wudu-steps/",
  "/quran/", "/quran/112/", "/quran/mushaf/", "/stories/", "/stories/yunus/", "/cards/", "/cards/hadith-01/", "/akhlaq/", "/akhlaq/found-money/", "/adhkar/", "/games/",
  "/games/who-am-i/", "/games/play/quran-journey/", "/games/play/good-deeds-runner/", "/games/memory-cards/", "/garden/", "/challenges/", "/achievements/", "/family/", "/parents/",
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

/* Game helpers: play a game to its result screen the way a child could. */

export const gameSection = (page: Page) => page.locator("main");
export const gameResult = (page: Page) => page.getByTestId("game-result");

/** Buttons that never advance a round and would only loop the player. */
const SKIP = /مكتملة|تلميح آخر|عودة إلى الخريطة|تراجع|أعد المحاولة|حاول مرة أخرى|غيّر المستوى|العب مرة أخرى|ألعاب أخرى/;

async function clickFirstVisible(candidates: Locator[]) {
  for (const c of candidates) {
    const ready = (await c.count()) && (await c.first().isVisible()) && (await c.first().isEnabled({ timeout: 1000 }).catch(() => false));
    if (ready && (await c.first().click({ timeout: 2000 }).then(() => true, () => false))) return true;
  }
  return false;
}

/** Keeps choosing until the result screen shows. */
export async function playByChoosing(page: Page, maxSteps = 400) {
  const sec = gameSection(page);
  for (let step = 0; step < maxSteps; step++) {
    if (await gameResult(page).isVisible()) return;
    const advanced = await clickFirstVisible([
      sec.getByRole("button", { name: "انطلق!", exact: true }),
      sec.getByRole("button", { name: "التالي", exact: true }),
    ]);
    if (advanced) continue;
    // Read the choosable buttons in one pass: the round can change while we look.
    const buttons = sec.locator("button");
    const choices = await buttons.evaluateAll(
      (els, skip) =>
        els.flatMap((el, k) => {
          const b = el as HTMLButtonElement;
          const label = b.getAttribute("aria-label") ?? b.innerText;
          return !b.disabled && b.offsetParent !== null && !new RegExp(skip).test(label) ? [k] : [];
        }),
      SKIP.source,
    );
    if (!choices.length) {
      await page.waitForTimeout(100);
      continue;
    }
    // A DOM click: the next map stop bobs (never "stable"), and on phones a forced
    // coordinate click could land on the fixed bottom navigation instead.
    const pick = buttons.nth(choices[Math.floor(Math.random() * choices.length)]);
    if (process.env.DEBUG_GAMES) console.log(step, await pick.evaluate((b) => b.getAttribute("aria-label") ?? (b as HTMLElement).innerText).catch(() => "?"), page.url());
    await pick.evaluate((b) => (b as HTMLButtonElement).click(), undefined, { timeout: 2000 }).catch(() => undefined);
  }
  await expect(gameResult(page)).toBeVisible();
}

