# Roadmap

## Before public launch (blocking)
1. Scholarly review of all religious content (see docs/RELIGIOUS_CONTENT_REVIEW_REPORT.md) and human verification of the Quran text.
2. Run the E2E suite on Firefox and WebKit in CI; manual screen-reader passes on Android and iOS.
3. Choose a code license and publish a contact address for privacy/security.
4. Owner approval to deploy on Cloudflare Pages.

## Next
- Licensed Quran recitation audio (per-ayah) with offline download per surah.
- Juz' Tabarak and more surahs after verification.
- Hash-based CSP for inline scripts (drop `'unsafe-inline'`).
- Visual regression snapshots in CI.
- Optional English interface (locale infrastructure exists).
- Teacher mode for classrooms (still local-only).

## Later
- More stories (seerah chapters), more games, seasonal content (Ramadan, Hajj) after review.
- Printable worksheets and certificates.
