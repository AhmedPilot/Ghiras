"use client";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Scene } from "@/components/illustrations/Scene";
import { forAge } from "@/content";
import type { Scenario } from "@/content/schema";
import { isCompleted } from "@/lib/rewards";
import { useActiveProfile } from "@/store/app";

export function ScenarioList({ scenarios }: { scenarios: Scenario[] }) {
  const profile = useActiveProfile();
  const shown = forAge(scenarios, profile?.ageGroup);
  const done = shown.filter((s) => isCompleted(profile, `akhlaq:${s.slug}`)).length;
  return (
    <>
      <p className="mb-4 font-bold text-ink-soft">
        جرّبت {done} من {shown.length} موقفاً
      </p>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((s) => (
          <li key={s.slug}>
            <Link href={`/akhlaq/${s.slug}/`} className="flex h-full overflow-hidden rounded-[2rem] bg-white shadow-[var(--shadow-soft)] transition hover:-translate-y-1" data-testid={`scenario-${s.slug}`}>
              <Scene name={s.scene} className="w-28 shrink-0 sm:w-32" />
              <div className="flex flex-1 flex-col gap-1 p-4">
                <span className="self-start rounded-full bg-[#FFE6D8] px-2 text-xs font-bold text-[#a3461a]">{s.topic}</span>
                <h2 className="flex items-center gap-2 text-lg text-leaf-deep">
                  {s.title}
                  {isCompleted(profile, `akhlaq:${s.slug}`) ? <CheckCircle2 className="h-5 w-5 text-leaf" aria-label="مكتمل" /> : null}
                </h2>
                <p className="line-clamp-2 text-sm text-ink-soft">{s.content}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
