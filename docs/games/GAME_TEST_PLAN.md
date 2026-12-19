# Movement games — test plan

| Level | Tool | Scope | Command |
|---|---|---|---|
| Unit / property | Vitest | pure rules: 1000 stone layouts and 1000 flower spawns, 1000 mazes + the 15 fixed stages, 1000 runner stages, 1000 star fields, exact rak'ah counts from content, wudu order and coverage, rewards idempotence, mastery, checkpoints (validate, fall back, stale-write rules), audio queue priorities, profile separation, backup | `pnpm test` |
| Integration | Vitest | profile + ledger + garden water through `applyStageComplete` / `applyObjective` | `pnpm test` |
| End-to-end | Playwright (Chromium; Firefox/WebKit in CI) | per game: tutorial, real input (arrow keys, mouse drag/click, on-screen buttons), pause/resume, refresh-restore, stage completion, learning points written to IndexedDB, no second reward on replay, dashboard continue card | `pnpm e2e:build && pnpm test:e2e` |
| Accessibility | axe-core in Playwright | Games City and a game page: no serious/critical WCAG 2.2 AA issues | part of e2e |
| Build gate | verify-export | no withheld religious text or routes, no test hook in `out/` | `pnpm build` |
| Manual | owner | real phone and tablet, device voice quality, child sessions (CHILD_USABILITY_TEST.md) | — |

Test hooks: the e2e build exposes `window.__adventure.state()` (read-only position data) so a test can see where to go; the test still moves only with real input.

Entry: typecheck and lint clean. Exit for release: all automated tests pass on three engines in CI, the content is reviewed, narration recorded, a child session run, and no open blocker in GAME_BUG_REPORT.csv.
