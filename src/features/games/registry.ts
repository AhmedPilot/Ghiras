import { Brain, Compass, Gem, HelpCircle, Layers, ListOrdered, Map, SearchCheck, Timer, Users, type LucideIcon } from "lucide-react";

export type GameMeta = {
  slug: string;
  title: string;
  short: string;
  instructions: string[];
  color: string;
  Icon: LucideIcon;
  difficulties: boolean;
};

export const GAMES: GameMeta[] = [
  {
    slug: "who-am-i",
    title: "من أنا؟",
    short: "خمّن الإجابة من التلميحات التي تظهر تباعاً.",
    instructions: ["اقرأ التلميح الأول.", "إذا عرفت الإجابة اخترها، وإلا اطلب تلميحاً آخر.", "كلما أجبت بتلميحات أقل كان ذلك أروع!"],
    color: "#A78BFA",
    Icon: HelpCircle,
    difficulties: true,
  },
  {
    slug: "missing-word",
    title: "الكلمة المفقودة",
    short: "اختر الكلمة الناقصة لتكتمل الجملة.",
    instructions: ["اقرأ الجملة جيداً.", "اختر الكلمة المناسبة لملء الفراغ.", "اقرأ الشرح بعد كل إجابة."],
    color: "#26966B",
    Icon: Layers,
    difficulties: true,
  },
  {
    slug: "spot-the-mistake",
    title: "اكتشف الخطأ",
    short: "ابحث عن التصرف غير الصحيح في الموقف.",
    instructions: ["اقرأ الموقف وما فعله كل شخص.", "اضغط على التصرف الخاطئ.", "تعلّم التصرف الصحيح من الشرح."],
    color: "#FF9F68",
    Icon: SearchCheck,
    difficulties: true,
  },
  {
    slug: "knowledge-race",
    title: "سباق المعرفة",
    short: "أسئلة متنوعة مع مؤقت اختياري.",
    instructions: ["اختر المستوى، وفعّل المؤقت إن أردت.", "أجب عن الأسئلة واحداً تلو الآخر.", "لا بأس بالخطأ، فكل سؤال فرصة للتعلم."],
    color: "#74C9F4",
    Icon: Timer,
    difficulties: true,
  },
  {
    slug: "order-events",
    title: "رتب الأحداث",
    short: "رتّب خطوات الوضوء والصلاة وأحداث القصص.",
    instructions: ["اضغط على البطاقات بالترتيب الصحيح من الأول إلى الأخير.", "يمكنك أيضاً سحب البطاقات لترتيبها.", "اضغط «تحقق» عندما تنتهي."],
    color: "#145C46",
    Icon: ListOrdered,
    difficulties: true,
  },
  {
    slug: "memory-cards",
    title: "بطاقات الذاكرة",
    short: "طابق كل بطاقة مع ما يناسبها.",
    instructions: ["اقلب بطاقتين في كل مرة.", "إذا كانتا مترابطتين تبقيان مكشوفتين.", "طابق جميع البطاقات لتفوز!"],
    color: "#FFD166",
    Icon: Brain,
    difficulties: true,
  },
  {
    slug: "makkah-journey",
    title: "رحلة إلى مكة",
    short: "رحلة تعليمية في مناسك العمرة والحج.",
    instructions: ["انتقل بين محطات الرحلة على الخريطة.", "اقرأ عن كل محطة ثم أجب عن سؤالها.", "أكمل جميع المحطات لتنهي الرحلة."],
    color: "#C9935F",
    Icon: Compass,
    difficulties: false,
  },
  {
    slug: "family-challenge",
    title: "تحدي العائلة",
    short: "مسابقة عائلية على جهاز واحد من 2 إلى 6 لاعبين.",
    instructions: ["أضف أسماء اللاعبين واختر صورهم.", "اختر الفئات وعدد الجولات.", "يجيب كل لاعب في دوره، ونحتفل معاً في النهاية."],
    color: "#FF7B7B",
    Icon: Users,
    difficulties: false,
  },
  {
    slug: "divine-names",
    title: "أسماء الله الحسنى",
    short: "طابق كل اسم من أسماء الله الحسنى بمعناه.",
    instructions: ["اختر اسماً من أسماء الله الحسنى.", "ثم اختر معناه الصحيح.", "اقرأ الآية التي ورد فيها الاسم."],
    color: "#5A8DEE",
    Icon: Gem,
    difficulties: true,
  },
  {
    slug: "seerah-treasure",
    title: "كنز السيرة",
    short: "اكتشف كنوز السيرة النبوية على خريطة.",
    instructions: ["افتح صناديق الكنز على الخريطة بالترتيب.", "اقرأ المعلومة ثم أجب عن السؤال.", "اجمع كل الكنوز!"],
    color: "#E0A526",
    Icon: Map,
    difficulties: false,
  },
];

export const gameBySlug = (slug: string) => GAMES.find((g) => g.slug === slug);
