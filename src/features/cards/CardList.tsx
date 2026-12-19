"use client";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { ReviewBadge } from "@/components/ui/misc";
import { Unavailable } from "@/components/ui/Unavailable";
import type { LearningCard } from "@/content/schema";
import { isCompleted } from "@/lib/rewards";
import { useActiveProfile } from "@/store/app";
import { CARD_KIND_INFO, CARD_KIND_ORDER } from "./cardKinds";

export function CardList({ cards }: { cards: LearningCard[] }) {
  const profile = useActiveProfile();
  if (!cards.length) return <Unavailable title="الحكايات والدروس بانتظار المراجعة العلمية">تُنشر بعد أن يراجعها مختص ويتحقق من مصادرها.</Unavailable>;
  return (
    <div className="space-y-8">
      <nav aria-label="الأقسام" className="flex flex-wrap gap-2">
        {CARD_KIND_ORDER.filter((k) => cards.some((c) => c.kind === k)).map((k) => (
          <a key={k} href={`#${k}`} className={`inline-flex min-h-12 items-center rounded-full px-4 font-bold ${CARD_KIND_INFO[k].color}`}>
            {CARD_KIND_INFO[k].title}
          </a>
        ))}
      </nav>
      {CARD_KIND_ORDER.map((k) => {
        const list = cards.filter((c) => c.kind === k);
        if (!list.length) return null;
        return (
          <section key={k} id={k} aria-labelledby={`h-${k}`} className="scroll-mt-24">
            <h2 id={`h-${k}`} className="text-2xl text-leaf-deep">
              {CARD_KIND_INFO[k].title}
            </h2>
            <p className="mb-3 text-sm text-ink-soft">{CARD_KIND_INFO[k].sub}</p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => (
                <li key={c.slug}>
                  <Link href={`/cards/${c.slug}/`} className={`flex h-full flex-col gap-2 rounded-[2rem] p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-1 ${CARD_KIND_INFO[k].color}`} data-testid={`card-${c.slug}`}>
                    <span className="flex items-start justify-between gap-2 text-lg font-extrabold text-leaf-deep">
                      {c.title}
                      {isCompleted(profile, `card:${c.slug}`) ? <CheckCircle2 className="h-5 w-5 shrink-0 text-leaf" aria-label="أنهيتها" /> : null}
                    </span>
                    <span className="line-clamp-2 text-sm text-ink">{c.blocks[0]?.text}</span>
                    <ReviewBadge status={c.reviewStatus} className="mt-auto self-start" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
