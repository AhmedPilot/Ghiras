# CLAUDE.md — working on Ghiras

@AGENTS.md

Read this first, then [PROJECT_STATUS.md](PROJECT_STATUS.md) for what is done and what is next.

## Non-negotiable rules

1. **Never write Quran text by hand or from memory.** Quran text comes only from `content/ar/quran/surahs/*.json`, imported by `scripts/quran/import-quran.ts` from the pinned `quran-json` package and checked by `pnpm quran:verify`. Never use text-to-speech for Quran. No Quran audio exists yet; the UI says so honestly.
2. **Never invent hadith, grades, repetition counts, sources or reviewers.** If a grade is unknown, write that it will be determined after scholarly review.
3. **Never set `reviewStatus: "verified"`, `reviewedBy` or `reviewedAt`** unless a real, named human reviewer has signed off. AI-prepared content stays `pending_review`.
4. **UI code imports content only from `src/generated`** (via `src/content/index.ts` or server pages). Never import `content/ar/**` from `src/`. This is what keeps unverified religious content out of production bundles, HTML, caches and search.
5. **Points are learning points (نقاط تعلّم), never حسنات.** Never attach points or counts to acts of worship (prayer itself, dhikr counter, Quran recitation reward). No ranking by devotion, no streak punishment, no wilting plants, no loot boxes.
6. **Never depict prophets, angels or Allah.** Story scenes show places and nature only. No faces on worship poses.
7. Do not publish, push, buy domains or create paid services without the owner's explicit approval.
8. Do not report tests as passed unless they were run. Do not fabricate performance scores.

## Movement games (مدينة الألعاب) — product principles

These hold for the five Phaser games in `src/features/adventures/` and any future game:
- Audio-first for children who cannot read: every instruction is spoken and captioned; one voice at a time, priority adhan > instruction > task > resume > praise > environment. No background music, with one owner-approved exception (2026-12-23): سباق الأخلاق plays a quiet synthesised daf rhythm (percussion only, no melodic instruments) while running, ducks under speech, and has its own off button.
- Never synthesise the Adhan or Quran. The Adhan plays only from a verified licensed recording (none exists yet). Device TTS is only a fallback for instruction/task/resume lines.
- Kindness over speed: no lives, no game over, no punishing timers, no harmful obstacles; wrong answers get a gentle correction.
- Idle hints at 5 s (visual), 10 s (spoken), 15 s (demonstration). Success after a demonstration counts as assisted, never independent.
- Game score is separate from learning points. XP only through `applyAward` ledger keys (`adv:...:v1`), so rewards are idempotent per profile.
- Religious facts in games come only from `content/ar/adventures/*.json` (reviewed content); scenes never hardcode them.
- Progress is IndexedDB-only on this device; say so honestly. No cross-device sync exists.
- Test hooks (`window.__adventure`) only in `pnpm e2e:build` (`NEXT_PUBLIC_TEST_HOOKS=1`); verify-export fails if they reach `out/`.
- Controls are 56–72 px; every game playable by touch, keyboard and on-screen buttons. Docs: `docs/games/`.

## How things fit together

- Content: `content/ar/**` → `pnpm content:build` (Zod + `isPublishable` gate) → `src/generated/*.json`.
  - preview mode: everything except `rejected`; drafts carry a visible badge and a site-wide preview banner.
  - production mode: religious items only if `verified`; non-religious items if `verified` or `pending_review`; Quran only if `content/ar/quran/manifest.json` → `humanVerification.status === "verified"`.
- `pnpm build` runs the production gate and `scripts/content/verify-export.ts`, which fails the build if any withheld text or route appears in `out/`.
- Static export (`output: "export"`, `trailingSlash: true`). Dynamic routes use `generateStaticParams` + `dynamicParams = false`; an empty list emits a `_` placeholder page.
- Rewards: `src/config/rewards.ts` (values) + `src/lib/rewards.ts` (`applyAward`, pure, duplicate-safe via the `completed` ledger; daily scope uses `key@yyyy-mm-dd`).
- State: `src/store/app.ts` (Zustand) writes through to Dexie (`src/lib/db.ts`).
- Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before using a Next API.

## Commands

`pnpm dev` · `pnpm verify` · `pnpm test` · `pnpm build` · `pnpm e2e:build && pnpm test:e2e` (locally: `PW_CHROME_CHANNEL=chrome PW_BROWSERS=chromium`).

## Conventions

- TypeScript strict, functional React components, Tailwind tokens from `src/app/globals.css` (`leaf`, `leaf-strong` for white text, `mint`, `sun`, ...).
- Every interactive element ≥ 48px, has an accessible name, and works by keyboard.
- Arabic UI strings live in `src/i18n/ar.ts`.
- Random values that affect markup must be created after mount (hydration). Round trig-based SVG coordinates.
- Keep `PROJECT_STATUS.md` updated at the end of every work session.
