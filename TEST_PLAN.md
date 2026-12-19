# Test Plan

## Levels
| Level | Tool | Location | Runs against |
| --- | --- | --- | --- |
| Unit | Vitest (jsdom) | `tests/unit` | Pure logic: rewards, garden, challenges, backup, spaced repetition, achievements, family logic, publication gate, content validity, Quran integrity |
| Component | Vitest + Testing Library + fake-indexeddb | `tests/component` | ChoiceQuiz, UI primitives, Zustand store with IndexedDB |
| End-to-end | Playwright | `tests/e2e` | The static export (`out-preview/`), served locally |
| Accessibility | @axe-core/playwright | `tests/e2e/a11y.spec.ts` | 10 key pages, WCAG 2.0/2.1/2.2 A+AA rules |
| Build gate | `scripts/content/verify-export.ts` | `pnpm build` | Production `out/` folder |

## Browsers and viewports
Projects are generated in `playwright.config.ts`: Chromium, Firefox and WebKit × 360×800, 390×844, 430×932, 768×1024, 1024×768, 1440×900, 1920×1080. Functional specs run at 390×844 and 1440×900; the `@layout` spec (all routes: status, RTL, h1, no console errors, no horizontal scroll) runs at every viewport.

## How to run
```bash
pnpm test                      # unit + component
pnpm e2e:build                 # preview export into out-preview/
pnpm test:e2e                  # all browsers (needs `npx playwright install --with-deps`)
PW_CHROME_CHANNEL=chrome PW_BROWSERS=chromium pnpm test:e2e   # installed Chrome only
pnpm build                     # production build incl. leak scan
```

## Results of the latest run (2026-12-19, development container)
These are the real results; raw logs are in `reports/`.

| Suite | Result |
| --- | --- |
| Unit + component (Vitest) | **81 / 81 passed** (12 files) — `reports/unit-test-run.txt` |
| E2E, Chromium engine via installed Google Chrome, 7 viewports | **45 / 45 passed** — `reports/e2e-chrome-run.txt` |
| E2E in GitHub Actions CI (Chromium, Firefox, WebKit × 7 viewports) | **All passing** on commit a058b5a (2026-12-19). CI found and we fixed: a Firefox service-worker bug (304 responses passed through the worker), Firefox 304 status in tests, WebKit timing races in tests. The route sweep runs with the service worker blocked because Firefox logs prefetches aborted by fast navigation as worker errors; offline behaviour is covered by offline.spec.ts (Chromium). |
| Production build + export leak scan | **Passed**: 332 files scanned, 1,146 withheld fingerprints, 60 withheld routes, 0 leaks |
| Offline (service worker) | **Passed** in Chrome (automated spec + manual script) |
| TypeScript strict, ESLint | **Passed**, 0 errors, 0 warnings |
| Lighthouse 12 (mobile preset, lab) | Measured on 4 pages: accessibility, best practices and SEO 100; performance 82–88; CLS 0 — `reports/lighthouse/SUMMARY.md` |
| Real devices, screen readers (NVDA, VoiceOver, TalkBack) | **Not done** — manual cases in TEST_CASES.csv |

Bugs found by the tests and fixed before this run: service worker caused a page reload on the very first visit; hydration mismatches (shuffled scenario options, floating-point SVG coordinates, time-based ids); low contrast on white-on-green buttons, danger buttons, small locked labels; invalid ARIA grid in the garden; a decorative SVG causing horizontal scroll at 768 px; font-swap and guest-prompt layout shift (CLS 0.25 → 0).

## Test cases
`TEST_CASES.csv` (72 cases, GH-TC-001…GH-TC-072) lists every case, whether it is automated (and where) or manual.

## Entry / exit criteria for a release
- All unit/component tests and all E2E projects pass in CI on Chromium, Firefox and WebKit.
- `pnpm build` passes (including the leak scan).
- Manual screen-reader pass on one Android and one iOS device.
- Religious content intended for release has been verified by a named reviewer.
