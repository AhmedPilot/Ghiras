# Religious Content Review Report

Date prepared: 2026-12-19. Prepared by the AI engineering team (Claude). **No human scholarly review has taken place yet.** No item is marked verified and no reviewer is named.

## Summary of what is waiting for review
| Module | Items | Religious | Status | Published in production today |
| --- | --- | --- | --- | --- |
| Quran text (surah 1, 78–114) | 38 surahs / 571 ayahs | yes | machine-verified against source, human verification pending | 0 |
| Ayat al-Kursi excerpt (2:255) | 1 | yes | machine-verified, pending | 0 |
| Surah meanings for children | 12 | yes | pending_review | 0 |
| Prayer lessons | 9 | yes | pending_review | 0 |
| Wudu lessons | 3 | yes | pending_review | 0 |
| Prophets' stories | 10 (multi-chapter) | yes | pending_review | 0 |
| Adhkar | 24 | yes | pending_review | 0 |
| Quiz questions | 109 | 89 religious, 20 general | pending_review | 20 (non-religious) |
| Game items (who-am-i, spot-the-mistake, sequences, memory, missing-word, Makkah journey, divine names, seerah) | 100 | mostly religious | pending_review | 10 (non-religious) |
| Akhlaq scenarios | 31 | no (18 of them carry an optional Islamic reference, which is religious) | pending_review | 31 scenarios; references withheld |

Numbers come from `src/generated/report.json` after `pnpm content:build:prod`.

## What the automated checks guarantee
- Quran text is byte-identical to `quran-json@3.1.2` (quranenc.com Uthmani text), with correct ayah counts and order (`pnpm quran:verify`).
- Every item has review metadata; no item claims verification; production output contains no withheld text (`verify-export.ts`).

## What only a human reviewer can confirm
1. Quran text against a printed Madinah Mushaf.
2. Hadith wording, references and grades. About 160 items cite "مصادر متعددة" with a reference line; these need precise references.
3. Adhkar from Sunan Abi Dawud / at-Tirmidhi: grades are deliberately left as «تُحدَّد درجة الحديث بعد المراجعة العلمية».
4. Fiqh presentation in prayer/wudu lessons (obligatory vs sunnah, differences between schools).
5. Story details (no Israʼiliyyat, no invented speech), and the moral lessons drawn.
6. Correctness of each quiz answer and explanation.
7. The simplified meanings of the 99 Names items and the surah notes.

## Items the team flagged during drafting
- One quiz question about Surah Yasin was replaced because its claim was not well supported.
- Adhkar counts are only those stated in cited Bukhari/Muslim narrations; others are shown without counts.
- Stories avoid describing prophets physically; scenes show places only.

## How to record a review
Use [ISLAMIC_REVIEW_CHECKLIST.md](../ISLAMIC_REVIEW_CHECKLIST.md). For each approved item set `reviewStatus: "verified"`, `reviewedBy` (real name) and `reviewedAt` (ISO date) in its JSON file; for Quran set `humanVerification` in `content/ar/quran/manifest.json`. Then run `pnpm build`.
