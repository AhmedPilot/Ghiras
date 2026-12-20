# Asset Licenses

## Original artwork (this project)
All illustrations — mascot Nabta, avatars, landscapes, category icons, story and akhlaq scenes, garden items, growth stages, lesson pose glyphs, logo and app icons — were drawn in code for Ghiras (`src/components/illustrations`, `public/icons`). They are not copied from any third-party asset pack. License: same as the project code (owner to choose before release).

## Fonts (self-hosted via @fontsource 5.3.1)
| Font | License |
| --- | --- |
| Cairo | SIL Open Font License 1.1 |
| Tajawal | SIL Open Font License 1.1 |
| Noto Kufi Arabic | SIL Open Font License 1.1 |
| Amiri | SIL Open Font License 1.1 |
| Amiri Quran | SIL Open Font License 1.1 |

## Data
| Data | Source | License |
| --- | --- | --- |
| Quran text (Uthmani, Hafs) | quranenc.com via `quran-json@3.1.2` | README states **CC BY-SA 4.0**; the package.json field says CC-BY-4.0. We follow the stricter CC BY-SA 4.0 and attribute on `/sources` and on each surah page. The owner should also confirm quranenc.com's terms of use before launch. |
| Surah metadata (counts) | `quran-meta@7.1.0` | MIT (used at build time only) |

## Code libraries (runtime)
| Library | Version | License |
| --- | --- | --- |
| next | 16.5.3 | MIT |
| react, react-dom | 19.3.1 | MIT |
| motion | 15.0.3 | MIT |
| lucide-react | 1.94.0 | ISC |
| zustand | 5.1.0 | MIT |
| dexie | 4.4.7 | Apache-2.0 |
| zod | 4.6.7 | MIT |
| phaser | 3.90.0 | MIT |

Dev-only tools (Tailwind CSS, TypeScript, ESLint, Prettier, Vitest, Playwright, axe-core, Testing Library, fake-indexeddb, tsx) are MIT, Apache-2.0 or MPL-2.0 (axe-core) and are not shipped to users.

## Sounds
Interface sounds are synthesized at runtime with the Web Audio API; no audio files are included. Game narration currently uses the device's speech voice as a fallback; no recorded voice files and no Adhan recording are included.

## Avatar portraits
`public/avatars/boy.webp` and `girl.webp`: two illustrated child portraits supplied by the project owner on 2026-12-20 for profile avatars and the player's face in the walking games. Not photos of real children. Rights: provided by the owner; confirm the source licence before a public launch.

## Game artwork
All movement-game art (caterpillar, flowers, maze, mosque, balloon, runner scenes, faceless wudu figure) is original vector drawing in code (`src/features/adventures/scenes/art.ts`, `ui/AdventureArt.tsx`).


## Mushaf page images
`content/ar/quran/mushaf/pages/561.webp`–`604.webp` are the publisher's own colour pages of «مصحف الحفظ الميسر», unchanged (see CONTENT_SOURCES.md). The owner chose to use them on 2026-12-19; redistribution permission from the publisher has not been confirmed.
