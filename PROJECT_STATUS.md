# Project Status — Ghiras

Last updated: 2026-12-19. Version 0.1.0, deployed by the owner from https://github.com/AhmedPilot/Ghiras (main) to Cloudflare.

## Implemented and tested (automated tests executed and passing)
- Onboarding (5 steps + guest), local profiles, persistence in IndexedDB across reloads.
- Reward engine with duplicate prevention (once / daily scopes), configured point values, no حسنات wording.
- Learning cards: 37 owner-written items imported from the review workbook, signed off by the owner on 2026-12-19 and published in production. The other workbook sheets came back with no decisions, reviewer names or dates, so nothing else changed status.
- All 10 games played to the result screen by e2e tests (phone and desktop).
- Mushaf viewer: «مصحف الحفظ الميسر» colour pages 561–604 (end of التحريم, جزء تبارك, جزء عمّ), chosen by the owner; surah index, page turning, resume; published in production (owner review recorded); redistribution rights still to confirm with the publisher.
- Garden of good: rain over the whole garden from learning water, real-time growth timers, Quranic fruit trees, harvest basket, giving points and projects of good (cooler, well, orchard, school); plots open by level; persists after reload.
- Daily challenges (deterministic, 3 scored of distinct types + 1 offline); achievements; family challenge (2–6 players, age-adjusted pools and timers, no repeats); akhlaq scenarios with gentle feedback; quiz component; a full game (knowledge race) to the result screen.
- Parents: export, corrupted/oversized/invalid import rejection, wipe and restore, profile deletion with confirmation.
- Content pipeline: Zod validation, publication gate, production export leak scan (0 leaks); Quran text byte-for-byte verification.
- PWA offline after first visit, offline fallback page (Chrome).
- All 30 routes: status 200, Arabic RTL, visible h1, no console errors, no horizontal scroll at 360/390/430/768/1024/1440/1920 px (Chrome).
- Accessibility: 0 serious/critical axe violations on 10 key pages; skip link; reduced-motion setting. Lighthouse accessibility 100 on 4 pages.
- Results: Vitest 127/127; Playwright full suite on Chrome 92/94 on the first run (2 contrast failures fixed, then a11y 6/6 and the games spec 12/12), 2026-12-19. Typecheck and lint clean. Earlier CI green on Chromium, Firefox and WebKit (commit a058b5a). Logs in `reports/`.
- Deployed by the owner to Cloudflare Workers static assets.

### Movement games in مدينة الألعاب (2026-12-19)
- Five Phaser games: رحلة الثلاثين جزءًا, متاهة المسجد, سباق الأخلاق, رحلة الصلوات الخمس, بطل الوضوء (53 stages in total), with tutorial, pause/resume and countdown, checkpoints every 4 s and on events, idle hints, mute, game score separate from learning points, idempotent rewards, mastery, garden water and a dashboard «واصل اللعب» card.
- Tests: unit/property tests (1000 mazes, 1000 flower spawns, 1000 runner stages and star fields, rewards, mastery, checkpoints, audio queue); Playwright plays one stage of every game with real keyboard, mouse and on-screen buttons, including refresh-restore and duplicate-reward checks (phone and desktop, Chrome).
- All five games are published in production: the owner signed off the game content on 2026-12-19 (decision recorded in the project thread). A scholar review is still recommended.
- 2026-12-21, owner request «تراكمية، كل مرة يكون مستمتع أكتر ويتعلم»:
  - سباق الأخلاق became **حيّ الخير**: each kindness builds its own corner of the child's neighbourhood in three steps (e.g. وعاء ماء → بيت القطة → بيت للعصافير), helped friends (cat, school friend, bird) run along and cheer, every finished run plants a flower (up to 30), and levels 2–3 first ask the child to choose the kind way to help (gentle correction, no penalty). The map shows on the game intro and on the result card («بنيت في حيّك: …»).
  - رحلة الصلوات الخمس became a **day journey** with the album **سمائي**: one constellation per prayer (stars = rak'ahs from reviewed content) brightens as the child learns, counts alone and revises; 8 new stages were appended (5 islands quizzes «كم ركعة؟», 2 «ترتيب الصلوات» stages, and «رحلة اليوم كله» from Fajr to Isha that ends with a crescent). Mosque lanterns light up on success. 23 stages now (61 across the five games).
  - Everything is derived from saved progress (completed stage ids) plus a new optional `plays` counter in `AdventureProgress` (also in backups); no XP is attached to it.
  - `good-deeds-runner.json` v2 adds `buildsAr` and `choice` per activity, written by Claude, so the file is back to `pending_review` (non-religious, still published) until the owner reviews the new lines.
  - Tests: Vitest 136/136; Playwright runner and sky specs 10/10 on phone and desktop (Chrome), including the level-2 choice, the islands quiz with a wrong answer and the whole-day stage.
- 2026-12-23, owner requests: حديقتي became an interactive farm (fence, gate, path, farm house, بندق the dog, hens and eggs; `garden.farm`, tests in garden.spec.ts and garden.test.ts). سباق الأخلاق got faster stages, drag and drop, hearts and an optional daf rhythm (CLAUDE.md records the music exception). Vitest 140/140; full Playwright suite on Chrome 104/104 (phone and desktop).
- 2026-12-23, owner request: the garden became an isometric farm (beds in a fenced field, top stats bar, rain per bed, realistic growth stages in `PlantArt.tsx`, hour-long timers). Vitest 141/141; Playwright garden, a11y and routes specs on Chrome 27/27 (2 workers; a first run with more workers had 19 timeouts from an overloaded server and passed on rerun); `pnpm build` and verify-export OK.
- Not done: recorded narration (now ~250 lines; the owner will ask for the final sheet, built by `python3 scripts/games/voice_sheet.py <out.xlsx>` now; the Excel sent to the owner covers the first 200, the 31 new lines are in docs/games/ARABIC_VOICE_RECORDING_SCRIPT.csv listed in docs/games/ARABIC_VOICE_RECORDING_SCRIPT.csv), a licensed Adhan recording, tests with real children, real-device performance. See docs/games/GAME_RELEASE_READINESS.md.

## Implemented, not yet covered by automated tests (manually checked or unchecked)
- Quran memorize/exercise/meanings/review modes, story reader flow, prayer/wudu lessons and ordering, adhkar counter.
- Parent PIN, print layout, custom challenges, profile editing, favorites, settings other than motion.
- Service-worker update banner (needs two deployed versions to test).
- Real devices and screen readers (NVDA, VoiceOver, TalkBack).

## Awaiting dependencies or owner decisions
- GitHub repository: https://github.com/AhmedPilot/Ghiras (private), CI on push.
- `quran-json@3.1.2` is now marked deprecated on npm (translations lack redistribution rights; we use only the Arabic text). Re-import from a maintained source before launch.
- Deployment: the owner deploys to Cloudflare Workers static assets via `wrangler.jsonc` (DEPLOYMENT.md).
- Quran recitation audio: no licensed source reachable/approved; UI states it is unavailable.
- Code license choice and public contact address for privacy/security reports.
- Confirm quranenc.com terms of use (package metadata says CC-BY-4.0, README says CC BY-SA 4.0; we follow BY-SA).

## Awaiting scholarly review (blocks publication of religious content)
All religious content is `pending_review`; production currently publishes **none** of it:
Quran text (38 surahs) and meanings, 9 prayer + 3 wudu lessons, 10 stories, 24 adhkar, 89 religious questions, 90 religious game items, 18 akhlaq references. See docs/RELIGIOUS_CONTENT_REVIEW_REPORT.md and ISLAMIC_REVIEW_CHECKLIST.md.
Consequence for a production build today: prayer, wudu, stories, adhkar and Quran pages show an honest "awaiting review" message, and most games have no content; akhlaq scenarios, 20 general questions and some game items are available.

## Incomplete / known gaps
- Visual regression snapshots are not set up.
- Lighthouse mobile performance 82–88 (LCP ≈ 3.7–4.2 s simulated); further JS splitting would help.
- CSP still allows `'unsafe-inline'` for Next's inline bootstrap scripts.
- About 160 religious items cite "مصادر متعددة" and need precise references from the reviewer.

## How to resume
1. Read CLAUDE.md. 2. `pnpm install && pnpm verify`. 3. `pnpm e2e:build && PW_CHROME_CHANNEL=chrome PW_BROWSERS=chromium pnpm test:e2e`.
Next tasks, in order: owner/scholar review of content/ar/adventures/*.json and recording the game narration (docs/games/GAME_RELEASE_READINESS.md) → import scholar decisions from the review workbook (scripts/review/export_review.py produced it) → e2e coverage for Quran memorize/exercise modes → reviewer onboarding → deploy preview privately.
