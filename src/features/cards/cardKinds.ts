import type { LearningCard } from "@/content/schema";

export const CARD_KIND_INFO: Record<LearningCard["kind"], { title: string; sub: string; color: string }> = {
  story: { title: "قصص من القرآن", sub: "مواقف من قصص الأنبياء عليهم السلام", color: "bg-sky-soft" },
  companions: { title: "من حياة الصحابة", sub: "مواقف من حياة الصحابة والصحابيات", color: "bg-mint" },
  seerah: { title: "من السيرة النبوية", sub: "مواقف من حياة النبي ﷺ", color: "bg-sun/30" },
  lesson: { title: "صلاتي خطوة بخطوة", sub: "دروس قصيرة نتعلم بها الصلاة", color: "bg-[#FFE3D3]" },
  hadith: { title: "أحاديث نعيش بها", sub: "حديث ومعناه وكيف نطبّقه", color: "bg-lilac/15" },
  dhikr: { title: "أذكار يومي", sub: "ذكر النوم والاستيقاظ", color: "bg-cream" },
};

export const CARD_KIND_ORDER: LearningCard["kind"][] = ["story", "lesson", "hadith", "seerah", "companions", "dhikr"];
