/**
 * Writes docs/games/GAME_AUDIO_MANIFEST.json and docs/games/ARABIC_VOICE_RECORDING_SCRIPT.csv from the
 * reviewed game content and the spoken templates used by the scenes. Run: pnpm tsx scripts/games/generate-audio-docs.ts
 * No line is ever synthesised for the Adhan or for Quran; those rows are listed as licensed recordings only.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ADVENTURES } from "../../src/features/adventures/config";
import { PRAYER_ORDER } from "../../src/features/adventures/logic/mosqueMaze";

const ROOT = path.resolve(__dirname, "../..");
const read = (n: string) =>
  JSON.parse(
    readFileSync(path.join(ROOT, "content/ar/adventures", `${n}.json`), "utf8"),
  );
const qj = read("quran-journey");
const mm = read("mosque-maze");
const rn = read("good-deeds-runner");
const sk = read("prayer-sky");
const wd = read("wudu-hero");

type Row = {
  id: string;
  game: string;
  priority: string;
  text: string;
  source: "content" | "ui";
  religious: boolean;
  tts: "allowed_fallback" | "not_allowed";
  status: string;
  note: string;
};
const rows: Row[] = [];
const add = (
  game: string,
  id: string,
  priority: string,
  text: string,
  source: Row["source"],
  religious: boolean,
  note = "",
) =>
  rows.push({
    id,
    game,
    priority,
    text,
    source,
    religious,
    tts: ["instruction", "task", "resume"].includes(priority)
      ? "allowed_fallback"
      : "not_allowed",
    status: "needs_recording",
    note,
  });

for (const a of ADVENTURES) {
  add(
    a.id,
    `${a.id}-intro`,
    "instruction",
    a.instructions,
    "ui",
    false,
    "اسمع التعليمات",
  );
  add(
    a.id,
    `card-${a.id}`,
    "instruction",
    `${a.title}. ${a.tagline}`,
    "ui",
    false,
    "زر السماعة في بطاقة اللعبة",
  );
}
add(
  "all",
  "resume",
  "resume",
  "مرحبًا بعودتك يا بطل، هيا نكمل",
  "ui",
  false,
  "عند الاستكمال",
);

const ord = (n: number) => qj.parts[n - 1].ordinalAr;
for (let n = 1; n <= 30; n++) {
  add(
    "quran-journey",
    `qj-find-${n}`,
    "task",
    n === 1 ? `هيا نبحث عن الجزء ${ord(n)}` : `الآن ابحث عن الجزء ${ord(n)}`,
    "content",
    true,
    "أول المستوى يبدأ بـ«هيا نبحث عن الجزء …»",
  );
  add(
    "quran-journey",
    `qj-ok-${n}`,
    "praise",
    n % 10 === 0
      ? `رائع! لقد وصلت إلى الجزء ${ord(n)}`
      : `أحسنت! هذا هو الجزء ${ord(n)}`,
    "content",
    true,
  );
  add(
    "quran-journey",
    `qj-hint-${n}`,
    "task",
    `ابحث عن الزهرة التي عليها رقم ${n}`,
    "ui",
    false,
  );
}
add(
  "quran-journey",
  "qj-near-end",
  "praise",
  "اقتربنا من النهاية يا بطل",
  "ui",
  false,
);
add(
  "quran-journey",
  "qj-wrong-template",
  "task",
  "هذه زهرة {n}. نبحث أولًا عن الجزء {ordinal}",
  "content",
  true,
  "قالب: يُسجَّل لكل رقم أو يُركَّب من مقاطع",
);
add(
  "quran-journey",
  "qj-done",
  "instruction",
  "أحسنت! عرفت ترتيب أجزاء القرآن الثلاثين",
  "content",
  true,
);
for (const l of qj.levels)
  add(
    "quran-journey",
    `qj-done-${l.id}`,
    "instruction",
    `أحسنت! جمعت الأجزاء من ${ord(l.from)} إلى ${ord(l.to)}`,
    "content",
    true,
  );

for (const p of mm.prayers) {
  add(
    "mosque-maze",
    `mm-start-${p.id}`,
    "task",
    p.wudu
      ? `حان وقت صلاة ${p.nameAr}. لنذهب أولًا إلى مكان الوضوء`
      : `حان وقت صلاة ${p.nameAr}. هيا نمشي إلى المسجد`,
    "content",
    true,
  );
  add(
    "mosque-maze",
    `mm-done-${p.id}`,
    "instruction",
    `وصلنا إلى المسجد. ${p.timeAr}`,
    "content",
    true,
  );
  add(
    "mosque-maze",
    `mm-hint-${p.id}`,
    "task",
    "المسجد هناك، امشِ في الطريق إليه",
    "ui",
    false,
  );
  add(
    "mosque-maze",
    `adhan-${p.id}`,
    "adhan",
    "(أذان كامل)",
    "content",
    true,
    "تسجيل أذان مرخّص فقط. لا يُولَّد بالحاسوب أبدًا. غير موجود الآن.",
  );
}
rows
  .filter((r) => r.priority === "adhan")
  .forEach(
    (r) => ((r.status = "missing_licensed_recording"), (r.tts = "not_allowed")),
  );
add(
  "mosque-maze",
  "mm-wudu",
  "praise",
  "أحسنت! توضأنا، والآن إلى المسجد",
  "ui",
  true,
);
add(
  "mosque-maze",
  "mm-wudu-first",
  "task",
  "لنتوضأ أولًا، مكان الوضوء يلمع في الطريق",
  "ui",
  true,
);
add(
  "mosque-maze",
  "mm-hint-wudu",
  "task",
  "مكان الوضوء يلمع، امشِ إليه",
  "ui",
  false,
);

add(
  "good-deeds-runner",
  "run-start",
  "task",
  "هيا نركض في الحديقة، ونساعد من نقابله في الطريق",
  "ui",
  false,
);
for (const a of rn.activities) {
  add(
    "good-deeds-runner",
    `run-ask-${a.id}`,
    "task",
    a.askAr,
    "content",
    false,
  );
  add(
    "good-deeds-runner",
    `run-done-${a.id}`,
    "praise",
    a.doneAr,
    "content",
    false,
  );
}
add(
  "good-deeds-runner",
  "run-bag",
  "task",
  "نحمل الحقيبة بأمانة، ونعطيها لحارس الحديقة",
  "ui",
  false,
);
add(
  "good-deeds-runner",
  "run-ask-guard",
  "task",
  "أعطِ الحقيبة لحارس الحديقة",
  "ui",
  false,
);
add(
  "good-deeds-runner",
  "run-lane",
  "task",
  "تحرّك إلى الطريق المضيء ثم ساعد",
  "ui",
  false,
);
add(
  "good-deeds-runner",
  "run-hint",
  "task",
  "اسحب الشيء المضيء أو اضغط عليه لتساعد",
  "ui",
  false,
);
add("good-deeds-runner", "run-cleared", "praise", "أحسنت! أبعدت الأذى عن الطريق", "ui", false, "a box dragged off the road");
add("good-deeds-runner", "run-drag-offRoad", "task", "اسحبه إلى خارج الطريق", "ui", false);
add("good-deeds-runner", "run-drag-player", "task", "اسحب الحقيبة إليك", "ui", false);
add("good-deeds-runner", "run-drag-near", "task", "اسحبه إلى المكان المضيء", "ui", false);
add(
  "good-deeds-runner",
  "run-start-friends",
  "task",
  "هيا نركض مع أصدقائنا، ونساعد من نقابله في الطريق",
  "ui",
  false,
);
for (const a of rn.activities) {
  add(
    "good-deeds-runner",
    `run-choice-${a.id}`,
    "task",
    `${a.choice.askAr} ${a.choice.options[0].labelAr}، أم ${a.choice.options[1].labelAr}؟`,
    "content",
    false,
    "levels 2-3: the kind choice",
  );
  add(
    "good-deeds-runner",
    `run-fix-${a.id}`,
    "task",
    a.choice.fixAr,
    "content",
    false,
    "gentle correction after the other option",
  );
}
add(
  "good-deeds-runner",
  "run-finish",
  "instruction",
  "وصلنا! أحسنت، ساعدت كل من قابلته",
  "ui",
  false,
);

for (const id of PRAYER_ORDER) {
  const p = sk.prayers.find((x: { id: string }) => x.id === id);
  add(
    "prayer-sky",
    `sky-intro-${id}`,
    "task",
    `صلاة ${p.nameAr} ${p.countAr}. هيا نجمع ${p.starsAr}`,
    "content",
    true,
  );
  add(
    "prayer-sky",
    `sky-ask-${id}`,
    "task",
    `كم ركعة في صلاة ${p.nameAr}؟ اجمع نجمة لكل ركعة`,
    "content",
    true,
  );
  add(
    "prayer-sky",
    `sky-fix-${id}`,
    "task",
    `صلاة ${p.nameAr} ${p.countAr}. لنجمعها معًا`,
    "content",
    true,
  );
  add(
    "prayer-sky",
    `sky-done-${id}`,
    "instruction",
    `أحسنت! صلاة ${p.nameAr} ${p.countAr}`,
    "content",
    true,
  );
}
sk.countingAr.forEach((c: string, i: number) =>
  add("prayer-sky", `sky-count-${i + 1}`, "praise", c, "content", false),
);
for (const [i, id] of PRAYER_ORDER.entries()) {
  const p = sk.prayers.find((x: { id: string }) => x.id === id);
  add(
    "prayer-sky",
    `sky-q-count-${id}`,
    "task",
    `كم ركعة في صلاة ${p.nameAr}؟ طِر إلى الجزيرة الصحيحة`,
    "content",
    true,
    "islands quiz",
  );
  add("prayer-sky", `sky-fix-count-${id}`, "task", `صلاة ${p.nameAr} ${p.countAr}`, "content", true, "islands quiz correction");
  const next = sk.prayers.find((x: { id: string }) => x.id === PRAYER_ORDER[i + 1]);
  if (next) {
    add(
      "prayer-sky",
      `sky-q-next-${id}`,
      "task",
      `بعد صلاة ${p.nameAr}، أي صلاة تأتي؟ طِر إلى جزيرتها`,
      "content",
      true,
      "order of the day",
    );
    add(
      "prayer-sky",
      `sky-fix-next-${id}`,
      "task",
      `بعد صلاة ${p.nameAr} تأتي صلاة ${next.nameAr}`,
      "content",
      true,
      "order of the day correction",
    );
    add(
      "prayer-sky",
      `sky-yes-next-${id}`,
      "praise",
      `أحسنت! بعد صلاة ${p.nameAr} تأتي صلاة ${next.nameAr}`,
      "content",
      true,
      "order of the day praise",
    );
  }
}
add("prayer-sky", "sky-done-islands", "instruction", "أحسنت! أضأت كل الفوانيس", "ui", false);
add(
  "prayer-sky",
  "sky-done-day",
  "instruction",
  "أحسنت! طرت يومًا كاملًا من الفجر إلى العشاء",
  "ui",
  false,
);
add(
  "prayer-sky",
  "sky-hint",
  "task",
  "حرّك المنطاد نحو النجمة اللامعة",
  "ui",
  false,
);

add(
  "wudu-hero",
  "wudu-intention",
  "instruction",
  wd.intentionAr,
  "content",
  true,
);
for (const s of wd.steps) {
  add("wudu-hero", `wudu-step-${s.id}`, "task", s.sayAr, "content", true);
  add(
    "wudu-hero",
    `wudu-notyet-${s.id}`,
    "task",
    `ليس بعد. الآن ${s.nameAr}`,
    "content",
    true,
  );
  add(
    "wudu-hero",
    `wudu-hint-${s.id}`,
    "task",
    `امسح بإصبعك على ${s.nameAr}`,
    "content",
    true,
  );
}
add("wudu-hero", "wudu-ok", "praise", "أحسنت", "ui", false);
add("wudu-hero", "wudu-open-tap", "task", "افتح الصنبور أولًا", "ui", false);
add(
  "wudu-hero",
  "wudu-hint-tap",
  "task",
  "افتح الصنبور، ثم امسح على الجزء المضيء",
  "ui",
  false,
);
add(
  "wudu-hero",
  "wudu-save-water",
  "environment",
  "نمسح بيد مبلولة، ويمكننا إغلاق الصنبور حتى لا نسرف الماء",
  "ui",
  true,
);
add("wudu-hero", "wudu-closing", "instruction", wd.closingAr, "content", true);
add(
  "wudu-hero",
  "wudu-reminder",
  "instruction",
  wd.reminderAr,
  "content",
  true,
);

const manifest = {
  generatedFrom: [
    "content/ar/adventures/*.json",
    "src/features/adventures/config.ts",
    "scene speech templates",
  ],
  format: {
    container: "audio/mpeg or audio/ogg",
    sampleRate: 44100,
    loudness: "-16 LUFS",
    path: "public/audio/games/<id>.mp3",
  },
  rules: [
    "No Quran recitation and no Adhan is ever produced with text-to-speech.",
    "The Adhan plays only from a verified, licensed recording. None exists yet: release blocker for the Adhan feature.",
    "Until a recording exists, only lines with tts=allowed_fallback may use the device voice; the on-screen caption is always shown.",
    "Religious lines (religious=true) are recorded only after the content is reviewed (reviewStatus verified).",
  ],
  recorded: 0,
  total: rows.length,
  lines: rows,
};
writeFileSync(
  path.join(ROOT, "docs/games/GAME_AUDIO_MANIFEST.json"),
  JSON.stringify(manifest, null, 1) + "\n",
);
const esc = (v: string | boolean) => `"${String(v).replace(/"/g, '""')}"`;
const csv = [
  "id,game,priority,text,source,religious,tts,status,note",
  ...rows.map((r) =>
    [
      r.id,
      r.game,
      r.priority,
      r.text,
      r.source,
      r.religious,
      r.tts,
      r.status,
      r.note,
    ]
      .map(esc)
      .join(","),
  ),
].join("\n");
writeFileSync(
  path.join(ROOT, "docs/games/ARABIC_VOICE_RECORDING_SCRIPT.csv"),
  "\ufeff" + csv + "\n",
);
console.log(`audio docs: ${rows.length} lines`);
