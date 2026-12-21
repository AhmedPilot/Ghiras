# Movement games — requirements (مدينة الألعاب)

Five original movement games join the ten quiz games in Games City. No existing game was removed and no extra features were added.

| Game | Id | Stages | Controls | Learning objective ids |
|---|---|---|---|---|
| رحلة الثلاثين جزءًا | `quran-journey` | 5 (1–5, 6–10, 11–20, 21–30, 1–30) | arrows, swipe, on-screen pad | `quran.parts.sequence.01` … `.30` |
| متاهة المسجد | `mosque-maze` | 15 (5 prayers × 3 mazes) | arrows, swipe, pad | `prayer.times.<prayer>`, `prayer.times.wudu-before` |
| سباق الأخلاق («حيّ الخير») | `good-deeds-runner` | 15 (5 activities × 3 levels; levels 2–3 start with a kind choice) | lane buttons, swipe, tap the scene, left/right + help for the choice | `akhlaq.*` from content |
| رحلة الصلوات الخمس (رحلة اليوم + «سمائي») | `prayer-sky` | 23 (A guided, B independent, C mixed, Q islands quiz ×5, O order of the day ×2, D whole day) | drag/tap, pad, arrows; fly into an island to answer | `prayer.rakahs.<prayer>`, `prayer.order` |

**Cumulative worlds (2026-12-21).** Both games keep a world per child, derived from `completed` stage ids and `plays` (finished plays, replays included): حيّ الخير builds one piece per completed stage of each kindness (`logic/kindWorld.ts`), and «سمائي» lights each prayer's constellation (0 not yet, 1 guided, 2 independent or quiz, 3 revised; crescent after the whole day, `skyAlbum` in `logic/prayerSky.ts`). Flowers and album sparkles come from `plays`. None of this is XP.
| بطل الوضوء | `wudu-hero` | 3 (watch, practise with help, alone) | drag over the area, hold «اغسل», Space | `wudu.step.<step>` |

## Product principles (also in CLAUDE.md)
- Audio-first for children who cannot read yet; every spoken line is also captioned.
- Kindness over speed: no lives, no game over, no timers that punish, no harmful obstacles.
- Learning points (نقاط تعلّم) are never حسنات and never attached to worship.
- No depiction of prophets, angels or Allah; no faces on worship poses (the wudu figure is faceless).
- Religious facts come only from reviewed content in `content/ar/adventures/`; production publishes them only after human review.
- No synthesised Adhan or Quran, ever. The Adhan plays only from a verified licensed recording (none yet).

## Shared requirements and where they are met
| Requirement | Implementation |
|---|---|
| Tutorial on first play | `AdventurePlayer` phase `tutorial` + `TutorialDemo`, stored as `tutorialDone` |
| Pause / resume with countdown | pause overlay; 3-2-1 countdown before movement continues |
| Checkpoints every 3–5 s and on events | throttled 4 s flush + `important` saves after each objective; on pause, hide and leave |
| Idle hints 5 s / 10 s / 15 s | `AdventureScene.update` (glow, spoken hint, demonstration; demonstrated success counts as assisted) |
| Mute | sound button (`gameVoice`/`gameEffects` settings) |
| Labels | «العب الآن», «واصل اللعب», «اسمع التعليمات», «متابعة», «إعادة المرحلة», «العودة للمدينة» |
| Control size | 56–72 px (`h-16 w-16`, `sm:h-[72px]`) |
| Score separate from XP | game score in `profile.adventures[game].bestScore`; XP in `profile.points` via the ledger |
| Rewards | interaction 10 score, stage 100 score; objective 10 XP, first stage completion 20 XP, game completion 50 XP |
| Idempotent rewards | ledger keys `adv:obj:<id>:v1`, `adv:<game>:stage:<stage>:v1`, `adv:<game>:complete:v1` |
| Mastery | introduced → practicing → independent → mastered (2 days, ≥70%) → needs_revision (3 wrong in a row) |
| Garden | water through `applyAward` (1 per stage, 3 per game) |
| Dashboard | «واصل اللعب» card from `lastAdventure` → `/games/play/<id>/#continue` |
| Profile isolation | progress, mastery and checkpoints are keyed by profile id |
| Persistence | IndexedDB only, on this device. **There is no cross-device sync**; moving progress uses the existing backup file. |
