# Changelog

## [Unreleased]
### Changed
- Garden redesigned around simple growth logic (owner feedback): the child plants **seeds**, not ready-made flowers. Each watering uses one drop of water and grows that one plant by one stage (seed → sprout → bud/sapling → grown). A flower always stays a flower; trees take more waterings. Decorations need no water. Butterflies and birds come by themselves when flowers bloom and trees grow.
- Rain now falls from a small cloud onto the watered plot itself, and the plant pops as it grows.
- Plots open with level (6 at level 1, +3 per level, 24 at level 7); locked plots explain when they open.
- Clear child-friendly notifications in the garden (planted, grew with waterings left, fully grown, no water and how to get it, locked plot, decorations need no water) and a "how my garden grows" strip. The reward popup after each activity now says the child got a drop of water and announces a new level.
- Old saved gardens keep working: items saved before seeds existed count as fully grown.

## [0.1.0] — 2026-12-19 (unreleased, not deployed)
### Added
- Next.js 16 static app, Arabic RTL design system, original SVG illustrations and mascot Nabta (7 moods).
- Onboarding (5 steps + guest), local profiles, dashboard.
- Quran: verified import of surah 1 and 78–114 from `quran-json@3.1.2` with byte-level verification; reading, memorization, exercises, meanings, spaced review. No audio, no TTS.
- Prayer (9 lessons), wudu (3), prophets' stories (10), akhlaq scenarios (31), adhkar (24), 109 questions, 10 games.
- Garden with 7 levels, daily challenges, 12 achievements, family challenge (2–6 players), parents dashboard with export/import, print, PIN.
- Content pipeline with Zod validation and religious publication gate; production export leak scan.
- PWA: manifest, icons, service worker with offline fallback and update banner; security headers for Cloudflare Pages.
- Tests: 81 unit/component tests, 45 Playwright tests (Chrome), axe accessibility checks.
- Documentation set and TEST_CASES.csv.
