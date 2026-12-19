import { defineConfig, devices } from "@playwright/test";

/**
 * E2E tests run against the static export (the same files deployed to
 * Cloudflare Pages). `pnpm test:e2e` builds the preview export into
 * out-preview/ (all content, drafts labelled) and serves it.
 *
 * Browsers: Chromium, Firefox and WebKit. Where Playwright's own browser
 * downloads are unavailable, set PW_CHROME_CHANNEL=chrome to use an installed
 * Google Chrome for the Chromium projects (Firefox/WebKit then need CI).
 */
const PORT = 4174;
const chromeChannel = process.env.PW_CHROME_CHANNEL;
const only = process.env.PW_BROWSERS?.split(",") ?? ["chromium", "firefox", "webkit"];

const viewports = {
  "360x800": { width: 360, height: 800 },
  "390x844": { width: 390, height: 844 },
  "430x932": { width: 430, height: 932 },
  "768x1024": { width: 768, height: 1024 },
  "1024x768": { width: 1024, height: 768 },
  "1440x900": { width: 1440, height: 900 },
  "1920x1080": { width: 1920, height: 1080 },
} as const;

const engines = {
  chromium: { ...devices["Desktop Chrome"], ...(chromeChannel ? { channel: chromeChannel } : {}) },
  firefox: devices["Desktop Firefox"],
  webkit: devices["Desktop Safari"],
} as const;

type Engine = keyof typeof engines;
const projects = (Object.keys(engines) as Engine[])
  .filter((e) => only.includes(e))
  .flatMap((engine) =>
    Object.entries(viewports).map(([name, viewport]) => {
      // Functional flows run on one phone and one desktop size per engine;
      // layout checks (@layout) run on every viewport.
      const full = name === "390x844" || name === "1440x900";
      return {
        name: `${engine}-${name}`,
        use: { ...engines[engine], viewport, deviceScaleFactor: 1, isMobile: false, hasTouch: name.startsWith("3") || name.startsWith("4") ? engine !== "firefox" : false },
        grep: full ? undefined : /@layout/,
      };
    }),
  );

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 3,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "ar",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `npx serve@14 out-preview -l ${PORT} --no-port-switching`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects,
});
