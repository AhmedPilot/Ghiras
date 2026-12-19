"use client";
import { CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Scene } from "@/components/illustrations/Scene";
import { ReviewBadge } from "@/components/ui/misc";
import { Unavailable } from "@/components/ui/Unavailable";
import { forAge } from "@/content";
import type { Story } from "@/content/schema";
import { isCompleted } from "@/lib/rewards";
import { useActiveProfile } from "@/store/app";

export function StoryList({ stories }: { stories: Story[] }) {
  const profile = useActiveProfile();
  const [all, setAll] = useState(false);
  const shown = all ? stories : forAge(stories, profile?.ageGroup);
  if (!stories.length) return <Unavailable title="القصص بانتظار المراجعة العلمية">تُنشر قصص الأنبياء بعد مراجعتها والتحقق من مصادرها.</Unavailable>;
  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((s) => (
          <li key={s.slug}>
            <Link href={`/stories/${s.slug}/`} className="group flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-[var(--shadow-soft)] transition hover:-translate-y-1" data-testid={`story-${s.slug}`}>
              <Scene name={s.cover} className="aspect-[5/3] w-full transition group-hover:scale-[1.03]" />
              <div className="flex flex-1 flex-col gap-1 p-4">
                <h2 className="flex items-center gap-2 text-xl text-leaf-deep">
                  {s.title}
                  {isCompleted(profile, `story:${s.slug}`) ? <CheckCircle2 className="h-5 w-5 shrink-0 text-leaf" aria-label="مقروءة" /> : null}
                </h2>
                <p className="flex items-center gap-1 text-sm font-bold text-ink-soft">
                  <Clock className="h-4 w-4" aria-hidden /> {s.readingMinutes} دقائق • {s.chapters.length} فصول
                </p>
                <p className="text-sm text-ink-soft">{s.learningObjective}</p>
                <ReviewBadge status={s.reviewStatus} className="mt-auto self-start" />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {profile && shown.length < stories.length ? (
        <button type="button" onClick={() => setAll(true)} className="mt-4 min-h-12 rounded-full px-4 font-bold text-leaf-deep underline">
          عرض كل القصص ({stories.length})
        </button>
      ) : null}
    </>
  );
}
