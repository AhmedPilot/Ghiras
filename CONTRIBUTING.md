# Contributing

Thank you for helping children learn. Please read [CLAUDE.md](CLAUDE.md) (rules apply to humans too) and [CONTENT_GUIDELINES.md](CONTENT_GUIDELINES.md).

## Setup
```bash
pnpm install
pnpm dev
```

## Before opening a pull request
```bash
pnpm verify        # typecheck, lint, unit tests, Quran verification
pnpm build         # production build and leak scan
pnpm e2e:build && pnpm test:e2e
```

## Content contributions
- Edit JSON under `content/ar/` only. Keep `reviewStatus: "pending_review"`, `reviewedBy: null`, `reviewedAt: null`.
- Cite a precise source for every religious statement.
- Never add Quran text by hand; reference surah and ayah numbers.
- Only a qualified reviewer may mark items `verified`, recording their real name and the date.

## Code style
TypeScript strict, Prettier (`pnpm format`), ESLint. Keep logic pure and tested in `src/lib` or `features/*/…Logic.ts`. Accessible names for every control, minimum 48 px targets, RTL-safe logical CSS.

## Commit messages
Short imperative summary, body explaining why.
