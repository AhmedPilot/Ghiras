# Movement games — release readiness (2026-12-19)

## Decision: NO-GO for public release of all five games. GO for سباق الأخلاق in production.

| Gate | Status |
|---|---|
| All five games playable start to finish, automated tests passing (Chromium) | ✅ |
| Rewards idempotent, profile isolation, refresh-restore | ✅ (tested) |
| Production leak scan and no test hooks in production | ✅ |
| Accessibility (axe, 56–72 px controls, keyboard, touch alternatives) | ✅ automated; ⚠ no screen-reader or real-device check |
| Religious content of 4 games reviewed by a named human | ❌ pending (`content/ar/adventures/*.json`) |
| Recorded Arabic narration | ❌ 0 / 210 lines; device voice fallback only |
| Licensed Adhan recording | ❌ none; the mosque maze plays no Adhan (never synthesised) |
| Child usability session | ❌ not run (protocol ready) |
| Real-device performance | ❌ not measured (container numbers only) |
| Firefox / WebKit | ⚠ CI only, not run locally |

## What becomes visible where
- Production today: only سباق الأخلاق is playable; the other four cards say they await review.
- Preview build: all five, with the preview banner.

## To reach GO
1. Owner or scholar reviews and signs the four religious game files (reviewedBy + date).
2. Record narration from ARABIC_VOICE_RECORDING_SCRIPT.csv (at least instruction and task lines).
3. Decide on the Adhan: supply a licensed recording, or keep it absent and say so.
4. One session with children (CHILD_USABILITY_TEST.md) and one mid-range phone check.
5. CI green on all three engines.

Progress is stored only in this browser (IndexedDB). There is no cross-device sync.
