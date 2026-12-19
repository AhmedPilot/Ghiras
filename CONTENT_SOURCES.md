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

## Educational content (non-religious)
Akhlaq scenarios, challenge templates and achievements were written by the Ghiras team (`sourceType: educational`). The optional Islamic reference attached to a scenario is itself religious and is stripped from production builds until verified.

## Fonts and libraries
See [ASSET_LICENSES.md](ASSET_LICENSES.md).
