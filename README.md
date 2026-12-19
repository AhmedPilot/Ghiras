# غِراس (Ghiras) — نغرس اليوم ليُزهر الغد

Ghiras is a free, ad-free, Arabic-first Islamic learning web app for children aged 4–13. It covers prayer, wudu, short surahs, prophets' stories, good character, adhkar, games, daily challenges, a family quiz and a personal garden that grows with learning.

- **No accounts, no backend, no tracking.** All progress lives in the browser (IndexedDB).
- **Works offline** after the first visit (service worker + web app manifest).
- **Right-to-left, mobile-first**, WCAG 2.2 AA-oriented, reduced-motion aware.
- **Religious content is gated:** production builds publish religious items only after real human scholarly review. Everything prepared so far is marked `pending_review`. See [CONTENT_GUIDELINES.md](CONTENT_GUIDELINES.md) and [ISLAMIC_REVIEW_CHECKLIST.md](ISLAMIC_REVIEW_CHECKLIST.md).

> Current status: see [PROJECT_STATUS.md](PROJECT_STATUS.md). Nothing has been deployed publicly.

## Quick start

Requirements: Node.js 20+ (tested with Node 22) and pnpm 10.

```bash
pnpm install
pnpm dev               # http://localhost:3000 (preview content mode: drafts shown and labelled)
```

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server. Builds content in **preview** mode first. |
| `pnpm build` | **Production** static export to `out/`: verifies Quran data, builds content with the publication gate, `next build`, generates the service-worker precache list, then scans `out/` for any withheld content. Fails if anything leaks. |
| `pnpm build:preview` | Same export but with all draft content (for reviewers). Never deploy this publicly. |
| `pnpm start` | Serves `out/` locally on port 3000. |
| `pnpm quran:verify` | Byte-for-byte check of the Quran files against the pinned source package, plus counts, order and checksums. |
| `pnpm quran:import` | Re-imports Quran surahs from the pinned `quran-json` package (developers only). |
| `pnpm content:build` / `content:build:prod` | Validates `/content` with Zod and writes `src/generated`. |
| `pnpm typecheck` · `pnpm lint` · `pnpm format` | TypeScript strict, ESLint, Prettier. |
| `pnpm test` | Vitest unit + component tests. |
| `pnpm e2e:build` then `pnpm test:e2e` | Playwright end-to-end tests against the static export (`out-preview/`). |
| `pnpm verify` | typecheck + lint + unit tests + Quran verification. |

Playwright browsers: `npx playwright install --with-deps`. If the Playwright CDN is unreachable, run Chromium projects against an installed Chrome with `PW_CHROME_CHANNEL=chrome PW_BROWSERS=chromium pnpm test:e2e`.

## Project layout

```
content/ar/**          source content (JSON) with review metadata — the only place content is edited
scripts/content/       build-content.ts (Zod + publication gate), verify-export.ts (leak scan of out/)
scripts/quran/         import + verification of the Quran text
scripts/build/         postbuild.ts (service-worker precache + cache version)
src/generated/         build output of the content pipeline (gitignored)
src/app/               Next.js App Router routes: (site) public pages, (app) learning app, (bare) onboarding/offline
src/features/          feature modules (garden, quran, games, family, parents, ...)
src/components/        UI primitives, layout and original SVG illustrations (mascot "Nabta")
src/lib/ · src/store/  pure logic (rewards, backup, spaced repetition, ...) and the Zustand store with Dexie persistence
src/config/            reward points and garden levels (single source of truth)
public/                manifest, icons, sw.js, _headers (Cloudflare security headers)
tests/unit|component|e2e
```

## Documentation

[PRD](PRD.md) · [Architecture](ARCHITECTURE.md) · [Design system](DESIGN_SYSTEM.md) · [Content guidelines](CONTENT_GUIDELINES.md) · [Islamic review checklist](ISLAMIC_REVIEW_CHECKLIST.md) · [Content sources](CONTENT_SOURCES.md) · [Privacy](PRIVACY.md) · [Security](SECURITY.md) · [Test plan](TEST_PLAN.md) · [Test cases (CSV)](TEST_CASES.csv) · [Deployment](DEPLOYMENT.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Asset licenses](ASSET_LICENSES.md) · [Religious content review report](docs/RELIGIOUS_CONTENT_REVIEW_REPORT.md)

## License

Code: to be chosen by the project owner before public release (MIT suggested). Quran text: CC BY-SA 4.0 attribution applies, see [CONTENT_SOURCES.md](CONTENT_SOURCES.md). Illustrations are original to this project, see [ASSET_LICENSES.md](ASSET_LICENSES.md).
