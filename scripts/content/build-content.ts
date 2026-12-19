/**
 * Compiles /content/ar/** into src/generated/** with Zod validation and the
 * religious publication gate.
 *
 *   GHIRAS_CONTENT_MODE=preview     (default) all non-rejected items, drafts are labelled in the UI
 *   GHIRAS_CONTENT_MODE=production  religious items are included ONLY when reviewStatus === "verified"
 *
 * Because UI code may only import content from src/generated, unverified
 * religious content never reaches production bundles, static HTML, offline
 * caches or search indexes. scripts/content/verify-export.ts double-checks the
 * final `out/` folder.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  AchievementSchema,
  ChallengeTemplateSchema,
  DhikrSchema,
  DivineNameSchema,
  JourneyStopSchema,
  GoodDeedsContentSchema,
  LearningCardSchema,
  MosqueMazeContentSchema,
  PrayerSkyContentSchema,
  QuranJourneyContentSchema,
  WuduHeroContentSchema,
  LessonSchema,
  MemoryPairSchema,
  MissingWordSchema,
  QuestionSchema,
  QuranIndexEntrySchema,
  QuranSurahSchema,
  ScenarioSchema,
  SeerahFactSchema,
  SequenceSchema,
  SpotMistakeSchema,
  StorySchema,
  SurahNotesSchema,
  WhoAmISchema,
  type ReviewMeta,
} from "../../src/content/schema";

export type ContentMode = "preview" | "production";
const ROOT = process.cwd();
const LOCALE = "ar";
const SRC = path.join(ROOT, "content", LOCALE);
const OUT = path.join(ROOT, "src", "generated");

export function isPublishable(item: Pick<ReviewMeta, "religious" | "reviewStatus">, mode: ContentMode) {
  if (item.reviewStatus === "rejected") return false;
  if (mode === "preview") return true;
  if (item.religious) return item.reviewStatus === "verified";
  return item.reviewStatus === "verified" || item.reviewStatus === "pending_review";
}

const readJson = (rel: string) => JSON.parse(readFileSync(path.join(SRC, rel), "utf8"));
const readDir = (rel: string) =>
  existsSync(path.join(SRC, rel))
    ? readdirSync(path.join(SRC, rel)).filter((f) => f.endsWith(".json")).sort().map((f) => readJson(path.join(rel, f)))
    : [];

type Report = { mode: ContentMode; modules: Record<string, { total: number; published: number; withheld: string[] }> };

export function buildContent(mode: ContentMode) {
  const errors: string[] = [];
  const report: Report = { mode, modules: {} };
  const ids = new Set<string>();

  function load<T extends z.ZodType>(name: string, schema: T, raw: unknown[]): z.infer<T>[] {
    const out: z.infer<T>[] = [];
    const withheld: string[] = [];
    raw.forEach((item, i) => {
      const r = schema.safeParse(item);
      if (!r.success) {
        errors.push(`${name}[${i}] ${(item as { id?: string })?.id ?? ""}: ${r.error.issues.map((x) => `${x.path.join(".")} ${x.message}`).join("; ")}`);
        return;
      }
      const v = r.data as z.infer<T> & { id?: string };
      if (v.id) {
        const key = `${name}:${v.id}`;
        if (ids.has(key)) errors.push(`${name}: duplicate id ${v.id}`);
        ids.add(key);
      }
      if ("reviewStatus" in (v as object) && !isPublishable(v as unknown as ReviewMeta, mode)) {
        withheld.push(v.id ?? String(i));
        return;
      }
      out.push(v);
    });
    report.modules[name] = { total: raw.length, published: out.length, withheld };
    return out;
  }

  // Quran (text integrity is verified separately by scripts/quran/verify-quran.ts)
  const manifest = readJson("quran/manifest.json");
  const quranVerified = manifest.humanVerification?.status === "verified";
  const quranPublishable = mode === "preview" || quranVerified;
  const index = z.array(QuranIndexEntrySchema).parse(readJson("quran/index.json"));
  const surahs = quranPublishable ? readDir("quran/surahs").map((s) => QuranSurahSchema.parse(s)) : [];
  report.modules.quran = { total: readDir("quran/surahs").length, published: surahs.length, withheld: quranPublishable ? [] : ["all (manifest humanVerification pending)"] };
  const excerpts = quranPublishable ? (readJson("quran/excerpts.json") as { id: string; surah: number; surahNameAr: string; ayahs: { n: number; text: string }[] }[]) : [];

  const lessonsPrayer = load("prayer", LessonSchema, readJson("prayer/lessons.json")).sort((a, b) => a.order - b.order);
  const lessonsWudu = load("wudu", LessonSchema, readJson("wudu/lessons.json")).sort((a, b) => a.order - b.order);
  const stories = load("stories", StorySchema, readDir("stories"));
  const scenarios = load("akhlaq", ScenarioSchema, readJson("akhlaq/scenarios.json")).map((sc) =>
    // Scenarios are educational; their optional Islamic reference is religious and gated separately.
    sc.reference && mode === "production" && sc.reference.reviewStatus !== "verified" ? { ...sc, reference: undefined } : sc,
  );
  const adhkarRaw = load("adhkar", DhikrSchema, readJson("adhkar/adhkar.json"));
  const questions = load("questions", QuestionSchema, readJson("quizzes/questions.json"));
  const notes = load("quranNotes", SurahNotesSchema, readJson("quran/notes.json"));
  const cards = load("cards", LearningCardSchema, readJson("cards/cards.json")).sort((a, b) => a.order - b.order);
  const games = {
    whoami: load("whoami", WhoAmISchema, readJson("games/who-am-i.json")),
    spotMistake: load("spotMistake", SpotMistakeSchema, readJson("games/spot-the-mistake.json")),
    sequences: load("sequences", SequenceSchema, readJson("games/sequences.json")),
    memory: load("memory", MemoryPairSchema, readJson("games/memory.json")),
    missingWord: load("missingWord", MissingWordSchema, readJson("games/missing-word.json")),
    journey: load("journey", JourneyStopSchema, readJson("games/makkah-journey.json")).sort((a, b) => a.order - b.order),
    names: load("names", DivineNameSchema, readJson("games/divine-names.json")),
    seerah: load("seerah", SeerahFactSchema, readJson("games/seerah-treasure.json")).sort((a, b) => a.order - b.order),
  };
  const challenges = z.array(ChallengeTemplateSchema).parse(readJson("challenges/templates.json"));
  const achievements = z.array(AchievementSchema).parse(readJson("achievements/achievements.json"));

  // Resolve Quranic adhkar from the verified Quran dataset (never typed by hand).
  const adhkar = adhkarRaw.flatMap((d) => {
    if (!d.quran) return [d];
    if (!quranPublishable) return [];
    const parts: { label: string; ayahs: { n: number; text: string }[] }[] = [];
    if (d.quran.excerpt) {
      const e = excerpts.find((x) => x.id === d.quran!.excerpt);
      if (!e) errors.push(`adhkar ${d.id}: unknown excerpt ${d.quran.excerpt}`);
      else parts.push({ label: `سورة ${e.surahNameAr} (${e.ayahs[0].n})`, ayahs: e.ayahs });
    }
    for (const n of d.quran.surahs ?? []) {
      const s = surahs.find((x) => x.number === n);
      if (!s) errors.push(`adhkar ${d.id}: surah ${n} not imported`);
      else parts.push({ label: `سورة ${s.nameAr}`, ayahs: s.ayahs });
    }
    return [{ ...d, quranParts: parts }];
  });

  // Movement games: each game's educational data is one review-tracked item (withheld => null).
  const one = <T extends z.ZodType>(name: string, schema: T) => load(name, schema, [readJson(`adventures/${name}.json`)])[0] ?? null;
  const adventures = {
    "quran-journey": one("quran-journey", QuranJourneyContentSchema),
    "mosque-maze": one("mosque-maze", MosqueMazeContentSchema),
    "good-deeds-runner": one("good-deeds-runner", GoodDeedsContentSchema),
    "prayer-sky": one("prayer-sky", PrayerSkyContentSchema),
    "wudu-hero": one("wudu-hero", WuduHeroContentSchema),
  };

  // Cross-reference checks
  for (const n of notes) if (!index.find((s) => s.number === n.surah)?.available) errors.push(`quranNotes ${n.id}: surah ${n.surah} not imported`);
  for (const c of challenges) if (!c.href.startsWith("/")) errors.push(`challenge ${c.id}: bad href`);

  if (errors.length) {
    console.error(`Content validation FAILED (${errors.length}):\n- ${errors.join("\n- ")}`);
    process.exit(1);
  }

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const write = (f: string, data: unknown) => writeFileSync(path.join(OUT, f), JSON.stringify(data));
  write("prayer.json", lessonsPrayer);
  write("wudu.json", lessonsWudu);
  write("stories.json", stories);
  write("akhlaq.json", scenarios);
  write("adhkar.json", adhkar);
  write("questions.json", questions);
  write("cards.json", cards);
  write("games.json", games);
  write("quran-index.json", index.map((s) => ({ ...s, available: s.available && quranPublishable })));
  write("quran-surahs.json", surahs);
  write("quran-notes.json", notes);
  write("quran-source.json", { ...manifest.source, humanVerification: manifest.humanVerification, published: quranPublishable });
  write("mushaf.json", buildMushaf(mode, report));
  write("adventures.json", adventures);
  write("challenges.json", challenges);
  write("achievements.json", achievements);
  write("report.json", report);
  writeFileSync(
    path.join(OUT, "mode.ts"),
    `// Generated by scripts/content/build-content.ts — do not edit.\nexport const CONTENT_MODE: "preview" | "production" = ${JSON.stringify(mode)};\n`,
  );
  const sum = Object.entries(report.modules).map(([k, v]) => `${k} ${v.published}/${v.total}`).join(", ");
  console.log(`Content built in ${mode} mode: ${sum}`);
  return report;
}

/**
 * Mushaf page images (content/ar/quran/mushaf). They are copied to public/mushaf only when the
 * mushaf manifest is human-verified (or in preview), so the gate covers the images as well.
 */
function buildMushaf(mode: ContentMode, report: Report) {
  const dir = path.join(ROOT, "content", LOCALE, "quran", "mushaf");
  const target = path.join(ROOT, "public", "mushaf");
  rmSync(target, { recursive: true, force: true });
  const empty = { published: false, pages: 0, firstPage: 1, lastPage: 0, firstPageSurah: 1, pageSize: [1, 1], surahStartPage: {} };
  if (!existsSync(path.join(dir, "manifest.json"))) return empty;
  const manifest = JSON.parse(readFileSync(path.join(dir, "manifest.json"), "utf8")) as {
    source: { title: string; pages: number; riwaya: string; firstPage: number; lastPage: number; firstPageSurah: number; pageSize: [number, number] };
    humanVerification: { status: string; reviewedBy?: string; reviewedAt?: string };
    surahStartPage: Record<string, number>;
  };
  const { firstPage, lastPage, firstPageSurah } = manifest.source;
  const files = existsSync(path.join(dir, "pages")) ? readdirSync(path.join(dir, "pages")).filter((f) => /^\d{3}\.webp$/.test(f)).sort() : [];
  const expected = Array.from({ length: lastPage - firstPage + 1 }, (_, i) => `${String(firstPage + i).padStart(3, "0")}.webp`);
  if (files.length !== manifest.source.pages || expected.some((f, i) => files[i] !== f)) throw new Error(`mushaf: expected pages ${firstPage}-${lastPage} (${manifest.source.pages} files), found ${files.length}`);
  // Every surah after the one the first page continues must start in the range, in order.
  const surahs = Object.keys(manifest.surahStartPage).map(Number).sort((a, b) => a - b);
  const starts = surahs.map((n) => manifest.surahStartPage[String(n)]);
  const contiguous = surahs.every((n, i) => n === firstPageSurah + 1 + i) && (lastPage < 604 || surahs.at(-1) === 114);
  if (!contiguous || starts.some((p, i) => p < firstPage || p > lastPage || (i > 0 && p < starts[i - 1]))) throw new Error("mushaf: surahStartPage must list the surahs after firstPageSurah on ascending pages in range");
  const published = mode === "preview" || manifest.humanVerification.status === "verified";
  report.modules.mushaf = { total: files.length, published: published ? files.length : 0, withheld: published ? [] : ["all (mushaf humanVerification pending)"] };
  if (published) {
    mkdirSync(target, { recursive: true });
    for (const f of files) copyFileSync(path.join(dir, "pages", f), path.join(target, f));
  }
  if (!published) return empty;
  return {
    published,
    pages: files.length,
    firstPage,
    lastPage,
    firstPageSurah,
    pageSize: manifest.source.pageSize,
    title: manifest.source.title,
    riwaya: manifest.source.riwaya,
    humanVerification: manifest.humanVerification,
    surahStartPage: manifest.surahStartPage,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename ?? "");
if (isMain) {
  const mode = (process.env.GHIRAS_CONTENT_MODE ?? "preview") as ContentMode;
  if (mode !== "preview" && mode !== "production") throw new Error(`Unknown GHIRAS_CONTENT_MODE ${mode}`);
  buildContent(mode);
}
