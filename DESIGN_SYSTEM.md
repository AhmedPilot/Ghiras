# Design System

Tokens live in `src/app/globals.css` (`@theme`). Use the Tailwind classes they generate (`bg-leaf`, `text-leaf-deep`, ...); avoid ad-hoc hex values.

## Color
| Token | Hex | Use |
| --- | --- | --- |
| `leaf` | #26966B | Primary green: progress bars, toggles, illustrations, large text |
| `leaf-strong` | #1F7F59 | Buttons and pills with white text (meets 4.5:1) |
| `leaf-deep` | #145C46 | Headings, outlines, focus |
| `mint` | #DDF6E8 | Soft surfaces, selected state |
| `sky` / `sky-soft` | #74C9F4 / #E5F5FF | Water, sky, secondary surfaces |
| `sun` | #FFD166 | Celebration, points pill, highlights |
| `peach` | #FF9F68 | Warm accents, gentle "try again" |
| `lilac` | #A78BFA | Stories, magic accents |
| `cream` | #FFFBF1 | Page background |
| `ink` | #183B35 | Body text |
| white | #FFFFFF | Cards |
| danger | #B83227 | Destructive buttons only (white text 6:1) |

Rule: white text only on `leaf-strong`, `leaf-deep`, `ink` or danger. Never convey state by color alone (icons + text accompany right/wrong).

## Typography
- Display/headings: Cairo (700–800). Body: Tajawal. Brand wordmark: Noto Kufi Arabic.
- Hadith/adhkar: Amiri (`.hadith-text`). Quran: Amiri Quran (`.quran-text`), larger size and line-height, never altered.
- All fonts self-hosted via `@fontsource` (no external requests). User setting "larger text" scales the root size.

## Shape, depth, motion
- Rounded "blob" radii (`rounded-3xl`, `rounded-[2rem]`), soft layered shadows (`--shadow-soft`, `--shadow-pop`).
- Buttons press down visually (pop shadow). Minimum target 48×48 px (`min-h-12`).
- Motion is gentle (sway, bob, drift, twinkle, page-in). `prefers-reduced-motion` and the in-app setting disable it globally. No flashing, no autoplay sound, no background music. Sounds are synthesized tones, off by default.

## Illustration
- Original flat SVG with gradients, drawn in code (`src/components/illustrations`).
- Mascot **Nabta** (نبتة): a seedling with 7 moods (happy, thinking, celebrating, encouraging, reading, sleeping, waving).
- Prophets, angels and Allah are never depicted. Story scenes show landscapes, places and objects. Worship poses use faceless glyphs.
- No emoji as primary visuals.

## Components
`Button` / `LinkButton` (primary, secondary, sun, ghost, danger; sm/md/lg), `Panel`, `ProgressBar`, `PointsPill`, `ReviewBadge` (preview builds only), `SourceNote`, `FavoriteButton`, `Toggle` (role=switch), `Modal` (native dialog), `ChoiceQuiz`, `Celebration`, `MascotBubble`, `NarrateButton` (educational text only, never Quran), `CountdownRing`, `OrderingActivity` (tap or drag), `EmptyState`, `PageHeader`.

## Layout
- RTL everywhere (`dir="rtl"`), logical properties (`ms-`, `me-`, `start-`, `end-`).
- Mobile: bottom navigation (5 items). Desktop (≥ md): side navigation.
- Tested at 360, 390, 430, 768, 1024, 1440 and 1920 px with no horizontal scroll.

## Voice
Warm, short Arabic sentences addressed to the child. Mistakes are opportunities: "لنحاول مرة أخرى بلطف". Never shame, threaten or compare children.
