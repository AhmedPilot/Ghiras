import { countCompleted } from "@/lib/rewards";
import { daysAgoKey } from "@/lib/dates";
import type { Profile } from "@/lib/types";

export const TOPIC_LABELS: Record<string, string> = {
  quran: "القرآن",
  prayer: "الصلاة",
  wudu: "الوضوء",
  prophets: "قصص الأنبياء",
  seerah: "السيرة",
  akhlaq: "الأخلاق",
  adhkar: "الأذكار",
  pillars: "أركان الإسلام",
  safety: "الأمان",
  general: "معلومات عامة",
};

export function buildReport(p: Profile, now = new Date()) {
  const week = Array.from({ length: 7 }, (_, i) => {
    const k = daysAgoKey(6 - i, now);
    return { day: k, minutes: Math.round((p.daily[k]?.seconds ?? 0) / 60), count: p.daily[k]?.count ?? 0 };
  });
  const topics = Object.entries(p.topicStats).map(([topic, s]) => ({ topic, label: TOPIC_LABELS[topic] ?? topic, total: s.correct + s.wrong, accuracy: s.correct / Math.max(1, s.correct + s.wrong) }));
  return {
    lessons: countCompleted(p, "lesson:"),
    stories: countCompleted(p, "story:"),
    games: countCompleted(p, "game:"),
    scenarios: countCompleted(p, "akhlaq:"),
    surahsRead: countCompleted(p, "quran:read:"),
    memorizedAyahs: Object.values(p.quran).reduce((a, s) => a + s.memorized.length, 0),
    adhkarLearned: p.adhkarLearned.length,
    week,
    weekMinutes: week.reduce((a, d) => a + d.minutes, 0),
    strengths: topics.filter((t) => t.total >= 3 && t.accuracy >= 0.75).map((t) => t.label),
    revision: topics.filter((t) => t.total >= 3 && t.accuracy < 0.6).map((t) => t.label),
    completedLessonKeys: Object.keys(p.completed).filter((k) => k.startsWith("lesson:") || k.startsWith("story:")),
  };
}
