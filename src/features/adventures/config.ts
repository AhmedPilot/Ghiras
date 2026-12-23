/** The five movement games of مدينة الألعاب. Titles and art keys only; educational data is reviewed content. */
export const ADVENTURE_IDS = [
  "quran-journey",
  "mosque-maze",
  "good-deeds-runner",
  "prayer-sky",
  "wudu-hero",
] as const;
export type AdventureId = (typeof ADVENTURE_IDS)[number];

export type AdventureMeta = {
  id: AdventureId;
  title: string;
  /** Short spoken/visible tag line. */
  tagline: string;
  /** Spoken instructions for "اسمع التعليمات". */
  instructions: string;
  stages: number;
  color: string;
  /** Darker shade for white button text (WCAG AA contrast). */
  strong: string;
  sky: string;
  controls: "arrows" | "lanes" | "fly" | "touch";
  /** A quiet daf rhythm while playing (percussion only; owner request for this game). */
  music?: boolean;
};

export const ADVENTURES: AdventureMeta[] = [
  {
    id: "quran-journey",
    title: "رحلة الثلاثين جزءًا",
    tagline: "حرّك اليرقة واجمع الأزهار بالترتيب",
    instructions:
      "حرّك اليرقة بالأسهم أو بإصبعك، واجمع زهرة الرقم المطلوب، ثم الرقم الذي بعده.",
    stages: 5,
    color: "#3FAF6C",
    strong: "#1E7A48",
    sky: "#DDF6E8",
    controls: "arrows",
  },
  {
    id: "mosque-maze",
    title: "متاهة المسجد",
    tagline: "امشِ في الحيّ حتى تصل إلى المسجد",
    instructions:
      "امشِ بالأسهم أو بإصبعك في طرق الحيّ حتى تصل إلى المسجد. الطريق المضيء يساعدك.",
    stages: 15,
    color: "#1F7A8C",
    strong: "#155E6B",
    sky: "#E5F5FF",
    controls: "arrows",
  },
  {
    id: "good-deeds-runner",
    title: "سباق الأخلاق",
    tagline: "اركض وساعد من تقابله في الطريق",
    instructions:
      "اسحب يمينًا ويسارًا لتغيّر الطريق، وإلى أعلى لتقفز، وإلى أسفل لتنزلق. اسحب الأشياء إلى مكانها، أو اضغط على الشيء المضيء لتساعد، واجمع قلوب الخير.",
    stages: 15,
    color: "#F08A4B",
    strong: "#A8481A",
    sky: "#FFE6D8",
    controls: "lanes",
    music: true,
  },
  {
    id: "prayer-sky",
    title: "رحلة الصلوات الخمس",
    tagline: "طِر يومًا كاملًا من الفجر إلى العشاء، وأضئ نجوم سمائك",
    instructions:
      "اضغط أو اسحب لتحرّك المنطاد، واجمع النجوم حتى تمتلئ الأماكن الفارغة، وطِر إلى الجزيرة الصحيحة.",
    stages: 23,
    color: "#7B5CF0",
    strong: "#5B3FD0",
    sky: "#EDE7FF",
    controls: "fly",
  },
  {
    id: "wudu-hero",
    title: "بطل الوضوء",
    tagline: "افتح الماء وتوضأ خطوة خطوة",
    instructions:
      "افتح الصنبور، ثم امسح بإصبعك على الجزء المضيء حتى يلمع، وانتقل للخطوة التالية.",
    stages: 3,
    color: "#2E9BD6",
    strong: "#1C6E9E",
    sky: "#E5F5FF",
    controls: "touch",
  },
];

export const adventureById = (id: string) =>
  ADVENTURES.find((a) => a.id === id);
