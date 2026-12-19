# Content Sources

## Quran text (imported, machine-verified, awaiting human verification)
| Field | Value |
| --- | --- |
| Text | Uthmani script, riwayat Hafs 'an 'Asim |
| Upstream | The Noble Qur'an Encyclopedia — https://quranenc.com |
| Package | `quran-json@3.1.2` by Risan Bagja Pradana (https://github.com/risan/quran-json), pinned exactly |
| License | CC BY-SA 4.0 for the compilation; attribution shown on `/sources` and on every surah page |
| Counts cross-check | `quran-meta@7.1.0` (Hafs): 114 surahs, 6,236 ayahs |
| Imported scope | Surah 1 and surahs 78–114 (38 surahs, 571 ayahs) plus the excerpt Ayat al-Kursi (2:255) |
| Integrity | `pnpm quran:verify`: byte-for-byte comparison with the package, ayah counts and order, per-surah SHA-256 checksums recorded in `content/ar/quran/manifest.json` |
| Package notice | npm now marks `quran-json@3.1.2` deprecated: "ships translations without redistribution rights and is unmaintained". Ghiras imports **only the Arabic text**, no translations. Before launch, re-import from a maintained, clearly licensed source (e.g. the author's current dataset or Tanzil) and re-run verification. |
| Human verification | **Pending.** Production builds do not publish Quran text until a qualified reviewer verifies it against a printed mushaf. |

Not used: text-to-speech for Quran. Quran audio is not included: the recitation sources we would use (e.g. everyayah.com) could not be reached from the build environment, and any recitation must have a license that allows redistribution. The UI states that recitation is unavailable.

## Religious educational content (drafted, pending review)
Prayer and wudu lessons, prophets' stories, adhkar, quiz and game questions, surah meanings. Each item cites its basis in `sourceName` / `sourceReference`:

| Source cited | Used for |
| --- | --- |
| القرآن الكريم | stories, lessons, questions (by surah:ayah reference) |
| صحيح البخاري، صحيح مسلم | adhkar, prayer, stories |
| سنن أبي داود، سنن الترمذي | some adhkar (grades left to the reviewer) |
| التفسير الميسر (مجمع الملك فهد) | simplified surah meanings |
| السيرة النبوية لابن هشام | seerah events |

About 160 items currently cite "مصادر متعددة" (multiple sources) with a reference line. The reviewer should replace these with precise references during review. See [docs/RELIGIOUS_CONTENT_REVIEW_REPORT.md](docs/RELIGIOUS_CONTENT_REVIEW_REPORT.md).

## Movement game content (drafted, pending review)
`content/ar/adventures/*.json`: juz' ordinals (Arabic ordinal words, no Quran text), prayer times in simple words (سورة الإسراء 78، سورة النساء 103), rak'ah counts (consensus; صحيح البخاري 350، صحيح مسلم 685), wudu steps (سورة المائدة 6؛ البخاري 159؛ مسلم 226), and five non-religious kindness scenes. All `pending_review`; production publishes only the kindness game until a reviewer signs off.

## Educational content (non-religious)
Akhlaq scenarios, challenge templates and achievements were written by the Ghiras team (`sourceType: educational`). The optional Islamic reference attached to a scenario is itself religious and is stripped from production builds until verified.

## Fonts and libraries
See [ASSET_LICENSES.md](ASSET_LICENSES.md).


## Mushaf page images (replaced 2026-12-19)
- Source: «مصحف الحفظ الميسر» (colour-coded, riwayat Hafs 'an 'Asim, Madinah 604-page numbering), https://hefzmoyaser.net/hafs. The site carries pages 561–604 (end of سورة التحريم, then جزء تبارك and جزء عمّ), chosen by the project owner on 2026-12-19. It replaces the earlier 569-page PDF.
- Import: `python3 -I scripts/quran/import-mushaf-pages.py 561 604`. The page images are kept byte for byte (original colours). Surah start pages are read from the title banners on the pages themselves (48 banners for surahs 67–114). SHA-256 of the pages in `content/ar/quran/mushaf/manifest.json`.
- Review: the owner chose this Mushaf as the reference on 2026-12-19. A scholarly page-by-page review is still recommended.
- Rights: the images belong to the publisher of مصحف الحفظ الميسر. Permission to redistribute them is not documented. Confirm it before a public launch.
