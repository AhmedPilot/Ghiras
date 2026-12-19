"""Writes docs/games/GAME_TEST_CASES.csv (Jira/Xray import layout). Run: python3 scripts/games/test_cases.py"""
import csv, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
H = ["Project Key","Test ID","Summary","Description","Actions","Data","Expected","Assignee","Folder","Priority","Environment","Sprint ID"]
E = "Chromium 390x844 + 1440x900 (static export, preview content)"
S = "GAMES-1"
cases = [
 # folder, priority, summary, description, actions, data, expected
 ("Games City","High","Five adventure cards are shown","Games City lists the five movement games above the quiz games","Open /games/ as a guest","-","Five cards with art, stage, progress and «العب الآن»"),
 ("Games City","Medium","Speaker button reads the card","Non-readers can hear the game name","Press the speaker button on a card","-","Name and tagline are spoken and captioned"),
 ("Games City","High","Card switches to «واصل اللعب»","After playing, the card offers to continue","Play one stage, return to /games/","-","Card shows «واصل اللعب», stage and best score"),
 ("Games City","High","Unreviewed religious games are hidden in production","Production build gate","Build production, open /games/","reviewStatus pending_review","Religious games show «تنتظر مراجعة»; runner playable"),
 ("Player","High","First visit shows the tutorial","Tutorial before the first stage","Press «العب الآن»","new profile","Animated demo and «متابعة» appear; instructions spoken"),
 ("Player","Medium","«اسمع التعليمات» replays instructions","Audio-first intro","Press «اسمع التعليمات»","-","Instruction line plays once (no overlap)"),
 ("Player","High","Pause and resume keep the position","Pause overlay","Play, press pause, then «متابعة»","-","Countdown 3-2-1 then play continues from the same place"),
 ("Player","Medium","«إعادة المرحلة» restarts cleanly","Restart from pause","Pause, press «إعادة المرحلة»","-","Stage restarts, checkpoint cleared"),
 ("Player","Medium","«العودة للمدينة» leaves safely","Exit from pause","Pause, press «العودة للمدينة»","-","Games City opens; position saved; audio stops"),
 ("Player","High","Refresh restores the stage","Checkpoint restore","Play, wait 4 s, reload, press «واصل اللعب»","-","Same stage, same progress, countdown before moving"),
 ("Player","High","Hidden tab pauses","visibilitychange","Switch tab during play","-","Game pauses, audio stops, checkpoint saved"),
 ("Player","Medium","Idle hints ladder","5 s glow, 10 s voice, 15 s demonstration","Do nothing during play","-","Glow at 5 s, spoken hint at 10 s, demonstration at 15 s"),
 ("Player","Medium","Mute switch","Voice and effects off","Press the sound button","-","No speech or effects; captions still shown"),
 ("رحلة الثلاثين جزءًا","High","Collect flowers in order","Level 1 (1–5)","Steer with arrow keys to each target","seed qj:l1","Each correct flower: chime, ordinal praise, next target"),
 ("رحلة الثلاثين جزءًا","High","Wrong flower only wiggles","No game over","Steer into a decoy number","-","Flower wiggles, gentle correction, caterpillar stops, target unchanged"),
 ("رحلة الثلاثين جزءًا","High","Never dies on walls or stones","Safety","Steer into a stone and an edge","-","Caterpillar stops; no life lost"),
 ("رحلة الثلاثين جزءًا","High","Resume at part 18 after 17","Checkpoint","Collect up to 17 in level 3/5, reload, continue","-","Target is 18; flowers re-spawn reachable"),
 ("رحلة الثلاثين جزءًا","Medium","Butterfly finish","Stage end","Collect the last number","-","Caterpillar becomes a butterfly; stage complete"),
 ("رحلة الثلاثين جزءًا","High","1000 flower spawns are valid","Property test","vitest adventures.test.ts","1000 seeds","Reachable, ≥4 cells away, never on stones/body"),
 ("متاهة المسجد","High","Walk to wudu then mosque","Fajr stage","Arrow keys along the streets","fajr-1","Wudu area first, then mosque; prayer time line spoken"),
 ("متاهة المسجد","High","Mosque before wudu is gently refused","Order","Reach mosque without wudu (Fajr)","-","«لنتوضأ أولًا»; stage not complete"),
 ("متاهة المسجد","High","1000 generated mazes valid","Property test","vitest adventures.test.ts","1000 seeds","BFS: home→(wudu)→mosque reachable"),
 ("متاهة المسجد","Medium","Hint path","Idle 15 s","Wait without moving","-","Dotted path to the next goal; result counts as assisted"),
 ("سباق الأخلاق","High","World waits at a kindness scene","No failure by speed","Run until the glowing scene","remove-obstacle-1","Runner stops; ask line spoken"),
 ("سباق الأخلاق","High","Help by tapping the scene","Touch alternative","Tap the glowing scene","-","Runner moves to the lane and helps; praise; +10 score"),
 ("سباق الأخلاق","High","Help with on-screen buttons","Keyboard/buttons","Lane buttons then «ساعد»","-","Same as tapping"),
 ("سباق الأخلاق","Medium","Obstacles are harmless","Bump","Run into a box","-","Short slow-down and wobble only"),
 ("سباق الأخلاق","Medium","Lost bag goes to the guard","Honesty task","Pick up the bag, reach the guard, help","lost-item-1","Bag handed over; praise"),
 ("سباق الأخلاق","High","1000 runner stages valid","Property test","vitest","1000 seeds","Every segment has a free lane"),
 ("رحلة الصلوات الخمس","High","Fajr collects exactly 2","Guided mode","Steer the balloon to stars","a-fajr","Counting «واحدة، اثنتان», then complete; extra stars ignored"),
 ("رحلة الصلوات الخمس","High","Counts match content","2/4/4/3/4","vitest","prayer-sky.json","Exact counts from reviewed content"),
 ("رحلة الصلوات الخمس","High","Independent wrong count is corrected gently","Mode B","Collect too few or too many","b-dhuhr","Correct count said; guided retry with slots"),
 ("بطل الوضوء","High","Ten steps in order","Level 1","Open tap, wash/wipe each glowing area","w1","Each step completes only after real coverage"),
 ("بطل الوضوء","High","Wrong area is «ليس بعد»","Order","Touch the feet during the face step","w3","Gentle correction; nothing completes"),
 ("بطل الوضوء","High","Hold-to-wash alternative","Accessibility","Hold «اغسل» or Space","-","Area fills; step completes"),
 ("بطل الوضوء","High","Tap must be closed and reminder shown","Ending","Finish all steps","-","Close-tap reminder; text says the practice does not replace real wudu"),
 ("Progress","High","Stage reward paid once","Idempotent ledger","Complete a stage twice","-","Second time shows «لعبتها من قبل», points unchanged"),
 ("Progress","High","Two profiles stay separate","Profile isolation","Play on profile A, switch to B","-","B has no progress or checkpoint from A"),
 ("Progress","High","Second tab cannot overwrite more progress","Cross-tab","Play in two tabs","-","Lower-progress write is rejected (shouldWrite)"),
 ("Progress","Medium","Backup includes game progress","Export/import","Export backup, import on clean browser","-","Stages, best scores and mastery restored"),
 ("Progress","Medium","Dashboard continue card","Home","Play a game, open /home/","-","«واصل اللعب» card with stage and learning points"),
 ("Audio","High","No synthesised Adhan or Quran","Policy","Reach a mosque","-","No Adhan plays (no licensed recording yet); no TTS for Adhan"),
 ("Audio","Medium","No overlapping speech","Queue","Trigger praise and a new task together","-","Task interrupts praise; one voice at a time"),
 ("Security","High","Test hooks absent from production","Build check","pnpm build","-","verify-export finds no __adventure in out/"),
]
with open(ROOT/"docs/games/GAME_TEST_CASES.csv","w",newline="",encoding="utf-8-sig") as f:
    w=csv.writer(f); w.writerow(H)
    for i,(folder,prio,summ,desc,act,data,exp) in enumerate(cases,1):
        w.writerow(["GH",f"GH-GAME-TC-{i:03d}",summ,desc,act,data,exp,"",f"Games/{folder}",prio,E,S])
print(len(cases),"cases")
