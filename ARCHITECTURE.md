# Architecture

## Overview
Ghiras is a fully static Next.js 16 (App Router) site exported to plain files (`output: "export"`) and served from any static host (Cloudflare Pages planned). There is no server, database, authentication or third-party script at runtime.

```
content/ar/**.json ──► scripts/content/build-content.ts ──► src/generated/*.json ──► Next.js pages (server components read JSON)
   (source + review metadata)   (Zod + publication gate)        (only gated content)         └─► client features (props)
                                                                                                    │
                                                         Zustand store ◄──► Dexie / IndexedDB ◄─────┘ (profiles, settings)
next build ──► out/ ──► scripts/build/postbuild.ts (SW precache + version) ──► scripts/content/verify-export.ts (leak scan)
```

## Key decisions
| Decision | Why |
| --- | --- |
| Static export | Free hosting, no attack surface, works offline, nothing to maintain. |
| Content compiled at build time | The publication gate runs before bundling, so unverified religious text can't reach JS chunks, HTML, the SW cache or search. |
| Server components read generated JSON and pass only what a page needs | Small pages (e.g. similar-ayah data is computed at build time instead of shipping every surah). |
| IndexedDB via Dexie | Larger, structured, async storage; survives reloads; easy export/import. |
| Zustand store with write-through persistence | Simple global state; every mutation persists immediately. |
| Pure logic modules (`src/lib`, `features/*/…Logic.ts`) | Unit-testable without React. |
| CSS-only page transitions and decorative animation | Content visible without JS; reduced-motion respected globally. |
| Service worker written by hand (`public/sw.js`) | Small, auditable; precache list injected after build. |

## Routing
- `(site)`: `/`, `/about`, `/sources`, `/privacy` — public pages with site header/footer.
- `(app)`: learning app with side navigation (desktop) and bottom navigation (mobile): `/home`, `/learn`, `/prayer[/lesson]`, `/wudu[/lesson]`, `/quran[/surah]`, `/stories[/slug]`, `/akhlaq[/slug]`, `/adhkar`, `/games[/slug]`, `/garden`, `/challenges`, `/achievements`, `/family`, `/parents`, `/favorites`, `/settings`, `/profiles`.
- `(bare)`: `/onboarding`, `/offline`.
- Dynamic routes: `generateStaticParams` + `dynamicParams = false`. If the production gate leaves a list empty, a `_` placeholder page renders an honest "awaiting review" message.

## Data model (local)
`Profile` (src/lib/types.ts): id, nickname, ageGroup, avatar, theme, isGuest, points, `completed` ledger (activity key → timestamp; daily keys `key@yyyy-mm-dd`), daily activity counts and active seconds, favorites, achievements, garden (placed items, water, wateredAt, time/season mode), Quran progress per surah (memorized ayahs, Leitner box, due date), adhkar learned, challenge log, custom challenges, recent items, topic stats, preferences. `Settings`: active profile, sound (off by default), motion, text size, numerals, parent PIN hash.

## Rewards and anti-farming
`applyAward` is pure: it returns the same profile if the ledger key exists. Once-scoped keys (stories, lessons, scenarios) award once ever; daily-scoped keys (games per difficulty, quizzes) once per day. Active time ticks are capped per call.

## Offline / PWA
`postbuild.ts` lists every exported file (except `.map`, legacy `.woff`, `sw.js`) and stamps a content hash as the cache version (`ghiras-<hash>`). The SW precaches in batches, serves navigations network-first with cache fallback and `/offline/` for unknown pages, and serves hashed assets cache-first. New versions wait; the app shows an "update available" banner and reloads only when the family taps it.

## Security headers
`public/_headers` (Cloudflare Pages) sets CSP, frame-ancestors none, nosniff, referrer policy, permissions policy, COOP and HSTS. See [SECURITY.md](SECURITY.md).

## Testing
Vitest (unit + component, jsdom, fake-indexeddb) and Playwright against the exported site. See [TEST_PLAN.md](TEST_PLAN.md).
