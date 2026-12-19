# Movement games — test execution report (2026-12-19)

Environment: cloud container, Node 20, Chrome (Playwright channel `chrome`), viewports 390×844 and 1440×900 for flows and all seven sizes for @layout checks. Firefox and WebKit were not available locally.

| Run | Result |
|---|---|
| `pnpm typecheck`, `pnpm lint` | clean |
| `pnpm test` (Vitest) | **127 / 127 passed** (36 new in tests/unit/adventures.test.ts) |
| Full Playwright suite, Chromium | **92 / 94 passed** on the first full run; the 2 failures were axe colour-contrast on the new «العب الآن» buttons |
| After the contrast fix: a11y spec (6 tests) | **6 / 6 passed** (now also scans a game page) |
| After all fixes: adventures spec, phone + desktop | **12 / 12 passed** |
| `pnpm build` (production) | passed; verify-export OK (523 files, 1158 fingerprints, 60 withheld routes), no test hook in `out/` |

What the e2e tests prove for each game: tutorial shown on first play; play with real keyboard, mouse or on-screen buttons until the stage is complete; a stage completion writes learning points to IndexedDB; replaying the same stage shows «لعبتها من قبل» and points do not change; refresh in the middle restores the position (caterpillar, runner); pause/resume keeps the place (maze); the dashboard shows «واصل اللعب».

Not covered by automation: levels beyond the first stage of each game (covered by unit tests on the rules), prayer-sky independent and mixed modes, the 15-second demonstration hint, two-tab play, the hidden-tab pause, real devices and screen readers.

Defects found and fixed during testing: see GAME_BUG_REPORT.csv (7 fixed, 4 open).
