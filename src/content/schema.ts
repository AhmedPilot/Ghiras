/**
 * Zod schemas for all educational content.
 * Content lives in /content/<locale>/** as JSON and is compiled at build time
 * by scripts/content/build-content.ts, which also applies the publication gate.
 */
import { z } from "zod";

export const AGE_GROUPS = ["seeds", "buds", "trees", "fruits"] as const;
export const AgeGroupSchema = z.enum(AGE_GROUPS);
export type AgeGroup = z.infer<typeof AgeGroupSchema>;

export const ReviewStatusSchema = z.enum(["draft", "pending_review", "verified", "rejected"]);
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>;

export const SourceTypeSchema = z.enum(["quran", "hadith", "scholarly", "educational"]);

/** Editorial + sourcing metadata required on every content item. */
export const ReviewMetaSchema = z.object({
  /** Religious items are hidden in production until verified by a human scholar. */
  religious: z.boolean(),
  sourceType: SourceTypeSchema,
  sourceName: z.string().min(1),
  sourceReference: z.string().min(1),
  sourceUrl: z.string().url().optional(),
  authenticity: z.string().optional(),
  reviewStatus: ReviewStatusSchema,
  reviewedBy: z.string().min(2).nullable(),
  reviewedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  version: z.number().int().positive(),
});
export type ReviewMeta = z.infer<typeof ReviewMetaSchema>;

const withReviewRules = <T extends z.ZodType<ReviewMeta & Record<string, unknown>>>(schema: T) =>
  schema.superRefine((item, ctx) => {
    if (item.reviewStatus === "verified" && (!item.reviewedBy || !item.reviewedAt)) {
      ctx.addIssue({ code: "custom", message: "verified items must name a human reviewer and a review date" });
    }
    if (item.reviewStatus !== "verified" && (item.reviewedBy || item.reviewedAt)) {
      ctx.addIssue({ code: "custom", message: "only verified items may carry reviewedBy/reviewedAt" });
    }
  });

const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, "ids are lowercase kebab-case");
const ageGroups = z.array(AgeGroupSchema).min(1);

export const ChoiceQuestionSchema = z
  .object({
    prompt: z.string().min(3),
    options: z.array(z.string().min(1)).min(2).max(5),
    answerIndex: z.number().int().min(0),
    explanation: z.string().min(3),
  })
  .refine((q) => q.answerIndex < q.options.length, "answerIndex out of range");
export type ChoiceQuestion = z.infer<typeof ChoiceQuestionSchema>;

/* ---------------- Lessons (prayer, wudu) ---------------- */
export const LessonSchema = withReviewRules(
  ReviewMetaSchema.extend({
    id,
    module: z.enum(["prayer", "wudu"]),
    order: z.number().int(),
    title: z.string(),
    ageGroup: ageGroups,
    category: z.string(),
    learningObjective: z.string(),
    illustration: z.string(),
    steps: z
      .array(
        z.object({
          title: z.string(),
          content: z.string(),
          illustration: z.string().optional(),
          say: z.object({ text: z.string(), reference: z.string() }).optional(),
          note: z.string().optional(),
        }),
      )
      .min(1),
    ordering: z.object({ prompt: z.string(), items: z.array(z.string()).min(3) }).optional(),
    quiz: z.array(ChoiceQuestionSchema).min(1),
  }),
);
export type Lesson = z.infer<typeof LessonSchema>;

/* ---------------- Stories ---------------- */
export const StorySchema = withReviewRules(
  ReviewMetaSchema.extend({
    id,
    slug: id,
    title: z.string(),
    ageGroup: ageGroups,
    category: z.literal("prophets"),
    readingMinutes: z.number().int().positive(),
    learningObjective: z.string(),
    cover: z.string(),
    chapters: z
      .array(
        z.object({
          title: z.string(),
          content: z.string(),
          scene: z.string(),
          references: z.array(z.string()).min(1),
          question: ChoiceQuestionSchema.optional(),
        }),
      )
      .min(3),
    moral: z.string(),
    application: z.string(),
    assessment: z.array(ChoiceQuestionSchema).min(2),
  }),
);
export type Story = z.infer<typeof StorySchema>;

/* ---------------- Learning cards (owner-contributed stories, seerah, lessons, hadith, adhkar) ---------------- */
export const CARD_KINDS = ["story", "companions", "seerah", "lesson", "hadith", "dhikr"] as const;
export const LearningCardSchema = withReviewRules(
  ReviewMetaSchema.extend({
    id,
    slug: id,
    kind: z.enum(CARD_KINDS),
    order: z.number().int(),
    title: z.string().min(2),
    ageGroup: ageGroups,
    /** Body: plain paragraphs, or a labelled block such as «لنفكّر معًا» or «المعنى». No Quran text is typed here. */
    blocks: z.array(z.object({ label: z.string().optional(), text: z.string().min(1) })).min(1),
    /** Surah:ayah references only; Quran text comes from the verified dataset. */
    quranRefs: z.string().optional(),
    question: z.object({ prompt: z.string().min(3), answer: z.string().min(1) }).optional(),
    contributor: z.string().optional(),
  }),
);
export type LearningCard = z.infer<typeof LearningCardSchema>;

/* ---------------- Akhlaq scenarios ---------------- */
export const ScenarioSchema = withReviewRules(
  ReviewMetaSchema.extend({
    id,
    slug: id,
    title: z.string(),
    topic: z.string(),
    ageGroup: ageGroups,
    category: z.literal("akhlaq"),
    learningObjective: z.string(),
    scene: z.string(),
    content: z.string(),
    options: z
      .array(z.object({ text: z.string(), best: z.boolean(), feedback: z.string() }))
      .min(2)
      .max(4)
      .refine((o) => o.filter((x) => x.best).length === 1, "exactly one best option"),
    advice: z.string(),
    reference: z.object({ text: z.string(), source: z.string(), reviewStatus: ReviewStatusSchema }).optional(),
  }),
);
export type Scenario = z.infer<typeof ScenarioSchema>;

/* ---------------- Adhkar ---------------- */
export const DhikrSchema = withReviewRules(
  ReviewMetaSchema.extend({
    id,
    title: z.string(),
    ageGroup: ageGroups,
    category: z.enum([
      "morning",
      "evening",
      "sleep",
      "waking",
      "home",
      "food",
      "toilet",
      "travel",
      "distress",
      "rain",
      "mosque",
      "wudu",
    ]),
    /** Arabic text of the dhikr. Omit when `quran` is given (text comes from the verified Quran dataset). */
    content: z.string().optional(),
    quran: z.object({ excerpt: z.string().optional(), surahs: z.array(z.number().int()).optional() }).optional(),
    repeat: z.number().int().positive(),
    repeatNote: z.string().optional(),
    learningObjective: z.string(),
    explanation: z.string(),
    audio: z.string().optional(),
  }),
).refine((d) => Boolean(d.content) !== Boolean(d.quran), "provide exactly one of content or quran");
export type Dhikr = z.infer<typeof DhikrSchema>;

/* ---------------- Question bank ---------------- */
export const QuestionSchema = withReviewRules(
  ReviewMetaSchema.extend({
    id,
    title: z.string().optional(),
    category: z.enum(["quran", "prayer", "wudu", "prophets", "seerah", "akhlaq", "adhkar", "pillars", "safety", "general"]),
    ageGroup: ageGroups,
    difficulty: z.enum(["easy", "medium", "hard"]),
    content: z.string().min(3),
    options: z.array(z.string()).min(2).max(4),
    answerIndex: z.number().int().min(0),
    explanation: z.string(),
    learningObjective: z.string().optional(),
  }),
);
export type Question = z.infer<typeof QuestionSchema>;

/* ---------------- Game-specific content ---------------- */
const gameItemBase = ReviewMetaSchema.extend({ id, ageGroup: ageGroups, difficulty: z.enum(["easy", "medium", "hard"]) });

export const WhoAmISchema = withReviewRules(
  gameItemBase.extend({ answer: z.string(), options: z.array(z.string()).min(3), clues: z.array(z.string()).min(3), explanation: z.string() }),
);
export const SpotMistakeSchema = withReviewRules(
  gameItemBase.extend({
    situation: z.string(),
    statements: z.array(z.object({ text: z.string(), mistake: z.boolean() })).min(3),
    explanation: z.string(),
  }),
);
export const SequenceSchema = withReviewRules(
  gameItemBase.extend({ title: z.string(), items: z.array(z.string()).min(3).max(7), explanation: z.string() }),
);
export const MemoryPairSchema = withReviewRules(
  gameItemBase.extend({ deck: z.string(), a: z.string(), b: z.string(), icon: z.string() }),
);
export const MissingWordSchema = withReviewRules(
  gameItemBase.extend({ before: z.string(), after: z.string(), answer: z.string(), distractors: z.array(z.string()).min(2), explanation: z.string() }),
);
export const JourneyStopSchema = withReviewRules(
  gameItemBase.extend({
    order: z.number().int(),
    title: z.string(),
    place: z.string(),
    content: z.string(),
    question: ChoiceQuestionSchema,
  }),
);
export const DivineNameSchema = withReviewRules(
  gameItemBase.extend({ name: z.string(), meaning: z.string(), ayahRef: z.string() }),
);
export const SeerahFactSchema = withReviewRules(
  gameItemBase.extend({ order: z.number().int(), title: z.string(), content: z.string(), question: ChoiceQuestionSchema }),
);

export type WhoAmI = z.infer<typeof WhoAmISchema>;
export type SpotMistake = z.infer<typeof SpotMistakeSchema>;
export type Sequence = z.infer<typeof SequenceSchema>;
export type MemoryPair = z.infer<typeof MemoryPairSchema>;
export type MissingWord = z.infer<typeof MissingWordSchema>;
export type JourneyStop = z.infer<typeof JourneyStopSchema>;
export type DivineName = z.infer<typeof DivineNameSchema>;
export type SeerahFact = z.infer<typeof SeerahFactSchema>;

/* ---------------- Quran ---------------- */
export const QuranSurahSchema = z.object({
  number: z.number().int().min(1).max(114),
  nameAr: z.string(),
  transliteration: z.string(),
  revelation: z.enum(["meccan", "medinan"]),
  ayahCount: z.number().int().positive(),
  sourceId: z.string(),
  sourceVersion: z.string(),
  checksum: z.string().length(64),
  ayahs: z.array(z.object({ n: z.number().int().positive(), text: z.string().min(1) })).min(1),
});
export type QuranSurah = z.infer<typeof QuranSurahSchema>;

export const QuranIndexEntrySchema = z.object({
  number: z.number().int(),
  nameAr: z.string(),
  transliteration: z.string(),
  revelation: z.enum(["meccan", "medinan"]),
  ayahCount: z.number().int(),
  available: z.boolean(),
  juz: z.number().int().nullable(),
});
export type QuranIndexEntry = z.infer<typeof QuranIndexEntrySchema>;

/** Child-friendly word meanings and simple explanations (educational, pending review). */
export const SurahNotesSchema = withReviewRules(
  ReviewMetaSchema.extend({
    id,
    surah: z.number().int(),
    ageGroup: ageGroups,
    category: z.literal("quran"),
    learningObjective: z.string(),
    content: z.string(),
    words: z.array(z.object({ ayah: z.number().int(), word: z.string(), meaning: z.string() })),
  }),
);
export type SurahNotes = z.infer<typeof SurahNotesSchema>;

/* ---------------- Challenges and achievements ---------------- */
export const ChallengeTemplateSchema = z.object({
  id,
  kind: z.enum(["scored", "offline"]),
  title: z.string(),
  description: z.string(),
  activity: z.enum(["quran", "story", "quiz", "akhlaq", "adhkar", "game", "lesson", "family", "kindness"]),
  href: z.string().startsWith("/"),
  ageGroup: ageGroups,
});
export type ChallengeTemplate = z.infer<typeof ChallengeTemplateSchema>;

export const AchievementSchema = z.object({
  id,
  title: z.string(),
  description: z.string(),
  icon: z.string(),
  rule: z.object({
    type: z.enum(["activities", "stories", "games", "scenarios", "lessons", "quran", "points", "gardenItems", "challenges", "activeDaysInWeek"]),
    threshold: z.number().int().positive(),
  }),
});
export type Achievement = z.infer<typeof AchievementSchema>;

/* ---------------- Movement games (مدينة الألعاب الحركية) ---------------- */
const AdventureMeta = ReviewMetaSchema.extend({ id: z.enum(["quran-journey", "mosque-maze", "good-deeds-runner", "prayer-sky", "wudu-hero"]) });
const PrayerId = z.enum(["fajr", "dhuhr", "asr", "maghrib", "isha"]);

export const QuranJourneyContentSchema = withReviewRules(
  AdventureMeta.extend({
    id: z.literal("quran-journey"),
    juzCount: z.literal(30),
    parts: z.array(z.object({ n: z.number().int().min(1).max(30), ordinalAr: z.string().min(3) })).length(30),
    levels: z.array(z.object({ id: z.string(), from: z.number().int().min(1).max(30), to: z.number().int().min(1).max(30) })).min(1),
    facts: z.array(z.string()),
    note: z.string(),
  }).refine((c) => c.parts.every((p, i) => p.n === i + 1), "parts must be numbered 1..30 in order"),
);
export type QuranJourneyContent = z.infer<typeof QuranJourneyContentSchema>;

export const MosqueMazeContentSchema = withReviewRules(
  AdventureMeta.extend({
    id: z.literal("mosque-maze"),
    prayers: z.array(z.object({ id: PrayerId, nameAr: z.string(), sky: z.enum(["dawn", "noon", "afternoon", "sunset", "night"]), timeAr: z.string().min(10), wudu: z.boolean() })).length(5),
    wuduNote: z.string(),
  }),
);
export type MosqueMazeContent = z.infer<typeof MosqueMazeContentSchema>;

export const PrayerSkyContentSchema = withReviewRules(
  AdventureMeta.extend({
    id: z.literal("prayer-sky"),
    prayers: z.array(z.object({ id: PrayerId, nameAr: z.string(), rakahs: z.number().int().min(2).max(4), countAr: z.string(), starsAr: z.string() })).length(5),
    scope: z.string(),
    countingAr: z.array(z.string()).length(4),
  }),
);
export type PrayerSkyContent = z.infer<typeof PrayerSkyContentSchema>;

export const WuduAreaSchema = z.enum(["hands", "mouth", "nose", "face", "armRight", "armLeft", "head", "ears", "footRight", "footLeft"]);
export const WuduHeroContentSchema = withReviewRules(
  AdventureMeta.extend({
    id: z.literal("wudu-hero"),
    steps: z.array(z.object({ id: z.string(), area: WuduAreaSchema, action: z.enum(["wash", "wipe", "rinse"]), nameAr: z.string(), sayAr: z.string(), ruling: z.enum(["fard", "sunnah", "varies"]) })).length(10),
    intentionAr: z.string(),
    closingAr: z.string(),
    reminderAr: z.string(),
    note: z.string(),
  }),
);
export type WuduHeroContent = z.infer<typeof WuduHeroContentSchema>;

export const GoodDeedsContentSchema = withReviewRules(
  AdventureMeta.extend({
    id: z.literal("good-deeds-runner"),
    activities: z
      .array(z.object({ id: z.string(), objective: z.string().regex(/^akhlaq\.[a-z.]+$/), nameAr: z.string(), askAr: z.string(), doneAr: z.string(), item: z.enum(["branch", "water", "books", "can", "bag"]),
          /** What this kindness builds in the child's neighbourhood at levels 1, 2 and 3. */
          buildsAr: z.array(z.string().min(2)).length(3),
          /** Levels 2 and 3: the child first picks the kind way to help (one right option, one gentle wrong one). */
          choice: z.object({
            askAr: z.string(),
            fixAr: z.string(),
            options: z
              .array(z.object({ labelAr: z.string(), icon: z.enum(["hands", "walk", "water", "ball", "books", "recycle", "grass", "guard", "keep"]), right: z.boolean() }))
              .length(2)
              .refine((o) => o.filter((x) => x.right).length === 1, "exactly one right option"),
          }),
        }))
      .length(5),
  }),
);
export type GoodDeedsContent = z.infer<typeof GoodDeedsContentSchema>;

export type AdventuresContent = {
  "quran-journey": QuranJourneyContent | null;
  "mosque-maze": MosqueMazeContent | null;
  "good-deeds-runner": GoodDeedsContent | null;
  "prayer-sky": PrayerSkyContent | null;
  "wudu-hero": WuduHeroContent | null;
};
