# Changelog

## [Unreleased]
### Changed
- حديقتي looks and plays like a real farm (owner request with a farm-game screenshot as reference, original art): the square plot grid became raised soil beds in an isometric field with a fence and gate, the farm house, pond, hen coop and بندق around it. A top bar shows level, learning points, water, basket and giving points. Rain falls from a small cloud over each bed that is growing. Plants show realistic stages (date palm: stone, blade, fan, offshoot, short trunk, young palm, tall palm with yellow then brown dates; fig, olive, pomegranate and apple saplings to trees with blossoms and unripe then ripe fruit; grape vine on a trellis; flowers from seed to bloom). Timers are now hours, not minutes: flowers 30 min to 2 h per stage, trees 1 to 24 h per stage, fruit every 2 to 8 h. On phones the farm scrolls sideways and opens in its middle.
- حديقتي is now a farm (owner request, «زي المزرعة السعيدة»): a farmyard with a wooden fence and gate, a path to a little farm house where Nabta waits, بندق the dog with his kennel and bowl, a chicken coop, and tilled beds inside a fenced field. The child can play with بندق, give him breakfast once a day, and feed the hens, who leave one egg a day to collect into the basket of good (given like fruit, one giving point). Animals never go hungry, sad or sick. Saved in `garden.farm` (backups too).
- سباق الأخلاق, more lively (owner request): faster runs, drag and drop (carry the branch off the road, the can to the bin, water to the cat, books to the friend, the lost bag to yourself; drag boxes off the road), hearts to collect, and a quiet synthesised daf rhythm (percussion only, ducks under speech) with its own off button. Tapping still works for every kindness.
- سباق الأخلاق → «حيّ الخير»: a neighbourhood that grows with every kindness (three build steps per kindness, saved per child), friends who run along and cheer, a flower for every finished run, and a choose-the-kind-way moment in levels 2–3 with a gentle correction.
- رحلة الصلوات الخمس → a day journey with the album «سمائي»: constellations per prayer that brighten with learning, lanterns that light up, and 8 new stages (islands quiz, order of the day, the whole day from Fajr to Isha ending with a crescent).
- Profiles can choose two new portrait avatars, a boy and a girl (owner-provided art). The chosen portrait shows in the header, dashboard and game screens, and becomes the walking child's face in متاهة المسجد and سباق الأخلاق (never on the wudu figure).
- Garden rain (owner request): after «أسأل الله إنزال المطر» the rain falls from a cloud at the top of the sky over the whole garden and keeps falling until every watered plant's growth timer ends (drops hidden with reduced motion).
- All five movement games are published: the owner reviewed and signed off `content/ar/adventures/*.json` on 2026-12-19.
- The Quran page no longer shows the «مصدر النص القرآني» box (owner request); the attribution stays on /sources/.

### Added
- Five movement games in مدينة الألعاب (Phaser 3.90, loaded only when a game opens): رحلة الثلاثين جزءًا (caterpillar collects juz' numbers in order, butterfly finish), متاهة المسجد (15 mazes across the five prayer times, wudu stop at Fajr), سباق الأخلاق (calm three-lane run that stops for five kinds of kindness), رحلة الصلوات الخمس (balloon collects rak'ah stars: guided, independent, mixed), بطل الوضوء (touch practice of the ten wudu steps with a tap and a water reminder). Shared player with tutorial, pause, countdown, checkpoints in IndexedDB, idle hints, captions and a priority voice queue; rewards through the existing ledger; Games City cards and a dashboard «واصل اللعب» card. Content in `content/ar/adventures/` (pending review). QA documents in `docs/games/`.
- End-to-end tests that play all ten games to the result screen (memory and ordering with small solvers) on phone and desktop, plus a check that replaying the same day gives no extra points. The older knowledge-race test now uses the same robust player.

### Changed
- The Mushaf is now «مصحف الحفظ الميسر» in colour (owner request): pages 561–604, from the end of سورة التحريم through جزء تبارك and جزء عمّ, with the publisher's colours unchanged. Page numbers are the real Madinah page numbers, the surah list and index show the 49 surahs on these pages, and surah start pages are read from the banners on the pages. The 569-page PDF and its import script were removed. The service worker drops the old Mushaf page cache (page names were reused).
- The 37 learning cards are published: the owner signed off on them on 2026-12-19 (decision recorded in the project thread), so each carries `reviewedBy: "Ahmed (project owner)"`. `import_new_content.py` gained `--reviewed-by/--reviewed-at` for rows the sheet leaves without a reviewer. A scholar's review is still recommended.
- Garden wording (owner request): the rain button says «أسأل الله إنزال المطر», and the related hints say «اسأل الله المطر»; after rain the message begins «الحمد لله».
- Tailwind 4.3.3 → 4.3.5. `pnpm audit --prod`: no known vulnerabilities.

- «حكايات ودروس» (/cards/): 37 items the owner wrote in the review workbook's «محتوى جديد» sheet: 10 Quran stories, 5 seerah, 4 companions, 10 prayer lessons, 6 hadith, 2 adhkar. Each card shows its source, grade and Quran references (no Quran text typed), a think-then-reveal question, and gives learning points once (none for adhkar). Imported by `scripts/review/import_new_content.py`, all `pending_review` because the sheet names no reviewer or date; visible in preview, withheld in production. The review workbook export now includes them.
- Mushaf viewer (/quran/mushaf/): all 569 pages of the owner-provided Madinah Mushaf PDF as WebP images, in a decorated child-friendly frame, with next/previous buttons, swipe and arrow keys, jump to any of the 114 surahs or a page number, and resume from the last page. The Quran page has an "open the Mushaf" card and a 114-surah index. Pages are cached when read (separate offline cache, not precached). No points are attached to reading.
- Pages pass through the content gate (content/ar/quran/mushaf/manifest.json); verify-export fails if they ship while unverified. The owner reviewed and approved the PDF on 2026-12-19.

### Changed
- Garden of good (owner feedback, second round): one drop of water rains over the **whole garden** and waters every thirsty plant. Each growth stage then takes real time (flowers 3, 8, 15 min; trees longer, palm about 3.5 h in total) with a countdown on every plot, and the plant is thirsty again afterwards. Time passes while the app is closed; plants never wilt.
- Fruit trees mentioned in the Quran (fig, grape, olive, pomegranate, palm) plus apple. Grown trees ripen fruit after each rain; the child picks it into the basket of good and gives it (to the needy, neighbours or family). Each fruit is one giving point (نقاط عطاء, not learning points, never حسنات/أجر) toward projects of good: water cooler, well (gives one drop a day), waqf palm orchard, Quran school. Finished projects appear in the garden scene. A gentle note says real charity is rewarded by Allah, with a real-life idea after each gift.
- Plant cards link to the related surah (التين 1, عبس 24–32) only when that surah is published.
- The garden is for planting only: decorations are no longer offered (old ones still display). Old trees become apple/fig/olive trees.
- Garden redesigned around simple growth logic (owner feedback): the child plants **seeds**, not ready-made flowers. Each watering uses one drop of water and grows that one plant by one stage (seed → sprout → bud/sapling → grown). A flower always stays a flower; trees take more waterings. Decorations need no water. Butterflies and birds come by themselves when flowers bloom and trees grow.
- Rain now falls from a small cloud onto the watered plot itself, and the plant pops as it grows.
- Plots open with level (6 at level 1, +3 per level, 24 at level 7); locked plots explain when they open.
- Clear child-friendly notifications in the garden (planted, grew with waterings left, fully grown, no water and how to get it, locked plot, decorations need no water) and a "how my garden grows" strip. The reward popup after each activity now says the child got a drop of water and announces a new level.
- Old saved gardens keep working: items saved before seeds existed count as fully grown.

## [0.1.0] — 2026-12-19 (unreleased, not deployed)
### Added
- Next.js 16 static app, Arabic RTL design system, original SVG illustrations and mascot Nabta (7 moods).
- Onboarding (5 steps + guest), local profiles, dashboard.
- Quran: verified import of surah 1 and 78–114 from `quran-json@3.1.2` with byte-level verification; reading, memorization, exercises, meanings, spaced review. No audio, no TTS.
- Prayer (9 lessons), wudu (3), prophets' stories (10), akhlaq scenarios (31), adhkar (24), 109 questions, 10 games.
- Garden with 7 levels, daily challenges, 12 achievements, family challenge (2–6 players), parents dashboard with export/import, print, PIN.
- Content pipeline with Zod validation and religious publication gate; production export leak scan.
- PWA: manifest, icons, service worker with offline fallback and update banner; security headers for Cloudflare Pages.
- Tests: 81 unit/component tests, 45 Playwright tests (Chrome), axe accessibility checks.
- Documentation set and TEST_CASES.csv.
