"use client";
import { BookOpen, Heart, Lock, Mosque, Puzzle, Sparkles, Sprout, Star, Target, TreePalm, Trees, BookMarked, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProgressBar } from "@/components/ui/misc";
import { achievements } from "@/content";
import { metricFor } from "@/lib/achievements";
import { useActiveProfile } from "@/store/app";

const ICONS: Record<string, LucideIcon> = { sprout: Sprout, book: BookOpen, story: BookMarked, puzzle: Puzzle, heart: Heart, quran: BookOpen, tree: Trees, star: Star, mosque: Mosque, target: Target, sparkle: Sparkles, palm: TreePalm };

export function AchievementsView() {
  const profile = useActiveProfile();
  return (
    <>
      <PageHeader title="إنجازاتي" sub="احتفال بخطواتك في رحلة التعلم" art="achievements" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="achievements">
        {achievements.map((a) => {
          const got = Boolean(profile?.achievements[a.id]);
          const value = profile ? metricFor(profile, a.rule.type) : 0;
          const Icon = ICONS[a.icon] ?? Star;
          return (
            <li key={a.id} className={`flex items-center gap-4 rounded-[2rem] p-5 shadow-[var(--shadow-soft)] ${got ? "bg-gradient-to-br from-[#FFF4CC] to-white" : "bg-white"}`}>
              <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full ${got ? "bg-sun" : "bg-cream"}`}>
                {got ? <Icon className="h-8 w-8 text-leaf-deep" aria-hidden /> : <Lock className="h-7 w-7 text-ink-soft" aria-hidden />}
              </span>
              <div className="flex-1">
                <h2 className="text-lg text-leaf-deep">{a.title}</h2>
                <p className="text-sm text-ink-soft">{a.description}</p>
                {!got ? <ProgressBar value={value / a.rule.threshold} label={`تقدم ${a.title}`} className="mt-2 h-2.5" /> : <p className="text-sm font-bold text-[#a07000]">تم الإنجاز!</p>}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-center text-sm text-ink-soft">الإنجازات تحتفل بالتعلم فقط، ولا توجد لوحات ترتيب أو مقارنات بين الأطفال.</p>
    </>
  );
}
