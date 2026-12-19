# Content Guidelines

## Where content lives
All content is JSON under `content/ar/`. Each item carries review metadata validated by `ReviewMetaSchema` (`src/content/schema.ts`):

```json
{
  "religious": true,
  "sourceType": "quran | hadith | scholarly | educational | ...",
  "sourceName": "...",
  "sourceReference": "...",
  "sourceUrl": "optional https URL",
  "authenticity": "optional, only if known from the source",
  "reviewStatus": "draft | pending_review | verified | rejected",
  "reviewedBy": null,
  "reviewedAt": null,
  "version": 1
}
```

`reviewedBy` and `reviewedAt` are required when, and only when, `reviewStatus` is `verified`.

## Publication gate
| Mode | Religious items | Non-religious items | Quran |
| --- | --- | --- | --- |
| preview (`pnpm dev`, `pnpm build:preview`) | all except rejected, labelled as drafts | all except rejected | shown with pending badge |
| production (`pnpm build`) | **verified only** | verified or pending_review | only if `manifest.humanVerification.status = "verified"` |

`verify-export.ts` scans the final `out/` folder and fails the build if any withheld text or route is present.

## Writing rules
1. Quran text is never typed. Reference surah/ayah numbers; the pipeline resolves text from the verified dataset.
2. Hadith: cite collection and number. Use only what the reviewer can confirm. Never invent a grade. If unknown: «تُحدَّد درجة الحديث بعد المراجعة العلمية».
3. Do not add repetition counts or virtues for adhkar unless the cited source states them.
4. Stories of prophets: stay with what is established in the Quran and authentic Sunnah; avoid Israʼiliyyat and invented dialogue. Never describe a prophet's face or depict them.
5. Fiqh: teach the agreed basics simply; where schools differ, say «اسأل أهلك أو معلمك» rather than choosing one silently.
6. Age-appropriate tone: short sentences, positive framing, no fear-based messages.
7. Gamification text never uses حسنات/ثواب/أجر for points, never counts acts of worship, never ranks devotion.
8. AI may help draft, but AI-drafted religious items must stay `pending_review` until a qualified human reviews them.

## Changing an item after review
Any edit to a verified item resets it to `pending_review`, increments `version`, and clears `reviewedBy`/`reviewedAt`.

## Adding a new language
Add a locale in `src/i18n/config.ts`, a strings file, and `content/<locale>/`. The pipeline currently reads `ar` only.
