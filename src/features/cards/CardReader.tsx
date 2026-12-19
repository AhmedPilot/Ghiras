"use client";
import { BookMarked, Eye, Lightbulb } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ReviewBadge } from "@/components/ui/misc";
import type { LearningCard } from "@/content/schema";
import { isCompleted } from "@/lib/rewards";
import { useActiveProfile, useApp } from "@/store/app";
import { CARD_KIND_INFO } from "./cardKinds";

/**
 * Reads one learning card. Finishing a card gives learning points once, except adhkar:
 * no points are ever attached to acts of worship.
 */
export function CardReader({ card }: { card: LearningCard }) {
  const profile = useActiveProfile();
  const award = useApp((s) => s.award);
  const track = useApp((s) => s.track);
  const [shown, setShown] = useState(false);
  const done = isCompleted(profile, `card:${card.slug}`);
  const info = CARD_KIND_INFO[card.kind];

  async function finish() {
    const href = `/cards/${card.slug}/`;
    if (card.kind === "dhikr") await track(`card:${card.slug}`);
    else await award({ key: `card:${card.slug}`, kind: "lesson", title: card.title, href });
  }

  return (
    <article className="mx-auto max-w-2xl space-y-4">
      <header className={`rounded-[2rem] p-5 ${info.color}`}>
        <p className="text-sm font-bold text-ink-soft">{info.title}</p>
        <h1 className="text-3xl text-leaf-deep">{card.title}</h1>
        <ReviewBadge status={card.reviewStatus} className="mt-2" />
      </header>

      <div className="space-y-3 rounded-[2rem] bg-white p-5 text-lg leading-9 shadow-[var(--shadow-soft)]">
        {card.blocks.map((b, i) =>
          b.label ? (
            <div key={i} className="rounded-2xl bg-sun/20 p-3">
              <p className="flex items-center gap-2 text-base font-extrabold text-[#8a5a00]">
                <Lightbulb className="h-5 w-5" aria-hidden />
                {b.label}
              </p>
              <p>{b.text}</p>
            </div>
          ) : (
            <p key={i}>{b.text}</p>
          ),
        )}
      </div>

      {card.question ? (
        <section className="rounded-[2rem] bg-mint/60 p-5" aria-labelledby="card-q">
          <h2 id="card-q" className="text-xl text-leaf-deep">
            سؤال
          </h2>
          <p className="mt-1 text-lg font-bold">{card.question.prompt}</p>
          {shown ? (
            <p className="mt-3 rounded-2xl bg-white p-3 text-lg" data-testid="card-answer">
              {card.question.answer}
            </p>
          ) : (
            <Button variant="secondary" className="mt-3" onClick={() => setShown(true)} data-testid="show-answer">
              <Eye className="h-5 w-5" aria-hidden />
              فكّر أولاً، ثم اعرض الإجابة
            </Button>
          )}
        </section>
      ) : null}

      <footer className="rounded-[2rem] bg-sky-soft p-4 text-sm leading-7">
        <p className="flex items-center gap-2 font-extrabold text-leaf-deep">
          <BookMarked className="h-5 w-5" aria-hidden /> المصدر
        </p>
        {card.quranRefs ? <p>القرآن الكريم: {card.quranRefs}</p> : null}
        <p>
          {card.sourceName}
          {card.sourceReference && card.sourceReference !== card.quranRefs ? ` — ${card.sourceReference}` : ""}
        </p>
        {card.authenticity ? <p className="whitespace-pre-line">درجة الحديث: {card.authenticity}</p> : null}
      </footer>

      <div className="flex justify-center">
        {done ? (
          <p className="font-extrabold text-leaf-deep" data-testid="card-done">
            أحسنت! أنهيت هذه البطاقة.
          </p>
        ) : (
          <Button size="lg" onClick={finish} disabled={!profile} data-testid="finish-card">
            أنهيت البطاقة
          </Button>
        )}
      </div>
    </article>
  );
}
