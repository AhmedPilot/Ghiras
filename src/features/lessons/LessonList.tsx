"use client";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LessonArt } from "@/components/illustrations/LessonArt";
import { ReviewBadge } from "@/components/ui/misc";
import { Unavailable } from "@/components/ui/Unavailable";
import { forAge } from "@/content";
import type { Lesson } from "@/content/schema";
import { isCompleted } from "@/lib/rewards";
import { useActiveProfile } from "@/store/app";

export function LessonList({ lessons, base }: { lessons: Lesson[]; base: "/prayer" | "/wudu" }) {
  const profile = useActiveProfile();
  const [all, setAll] = useState(false);
  const shown = all ? lessons : forAge(lessons, profile?.ageGroup);
  if (!lessons.length)
    return (
      <Unavailable title="الدروس بانتظار المراجعة العلمية">
        لا تُعرض الدروس الدينية في النسخة العامة إلا بعد مراجعتها من مختصين. راجع صفحة المصادر لمعرفة المزيد.
      </Unavailable>
    );
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((l, i) => {
          const done = isCompleted(profile, `lesson:${l.module}:${l.id}`);
          return (
            <li key={l.id}>
              <Link href={`${base}/${l.id}/`} className="flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-[var(--shadow-soft)] transition hover:-translate-y-1" data-testid={`lesson-${l.id}`}>
                <LessonArt name={l.illustration} className="h-36 w-full rounded-b-none" />
                <div className="flex flex-1 flex-col gap-1 p-4">
                  <span className="text-sm font-bold text-ink-soft">الدرس {i + 1}</span>
                  <h2 className="flex items-center gap-2 text-xl text-leaf-deep">
                    {l.title}
                    {done ? <CheckCircle2 className="h-5 w-5 text-leaf" aria-label="مكتمل" /> : null}
                  </h2>
                  <p className="text-sm text-ink-soft">{l.learningObjective}</p>
                  <ReviewBadge status={l.reviewStatus} className="mt-auto self-start" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      {profile && shown.length < lessons.length ? (
        <button type="button" onClick={() => setAll(true)} className="mt-4 min-h-12 rounded-full px-4 font-bold text-leaf-deep underline">
          عرض كل الدروس لجميع الأعمار ({lessons.length})
        </button>
      ) : null}
    </>
  );
}
