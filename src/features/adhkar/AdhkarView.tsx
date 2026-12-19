"use client";
import { Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FavoriteButton, Panel, ReviewBadge } from "@/components/ui/misc";
import { Unavailable } from "@/components/ui/Unavailable";
import { forAge } from "@/content";
import type { ResolvedDhikr } from "@/content/types";
import { playTone } from "@/lib/sound";
import { useActiveProfile, useApp } from "@/store/app";

export const ADHKAR_CATEGORIES: { key: ResolvedDhikr["category"]; label: string }[] = [
  { key: "morning", label: "أذكار الصباح" },
  { key: "evening", label: "أذكار المساء" },
  { key: "sleep", label: "أذكار النوم" },
  { key: "waking", label: "أذكار الاستيقاظ" },
  { key: "home", label: "المنزل" },
  { key: "food", label: "الطعام والشراب" },
  { key: "toilet", label: "الخلاء" },
  { key: "travel", label: "الركوب والسفر" },
  { key: "distress", label: "الخوف والحزن" },
  { key: "rain", label: "المطر" },
  { key: "mosque", label: "المسجد" },
  { key: "wudu", label: "الوضوء" },
];

function Counter({ target }: { target: number }) {
  const [n, setN] = useState(0);
  const sound = useApp((s) => s.settings.sound);
  const done = n >= target;
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => {
          if (done) return;
          setN(n + 1);
          playTone(n + 1 >= target ? "success" : "tap", sound);
        }}
        className={`relative flex h-20 w-20 items-center justify-center rounded-full text-xl font-extrabold shadow-[var(--shadow-soft)] transition active:scale-95 ${done ? "bg-leaf-strong text-white" : "bg-white text-leaf-deep"}`}
        aria-label={`العدّاد ${n} من ${target}`}
      >
        <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="40" cy="40" r="36" fill="none" stroke="#DDF6E8" strokeWidth="6" />
          <circle cx="40" cy="40" r="36" fill="none" stroke="#FFD166" strokeWidth="6" strokeDasharray={226} strokeDashoffset={226 - (226 * Math.min(n, target)) / target} strokeLinecap="round" />
        </svg>
        <span className="relative">{done ? <Check className="h-8 w-8" aria-hidden /> : `${n}/${target}`}</span>
      </button>
      {n > 0 ? (
        <Button variant="ghost" size="sm" onClick={() => setN(0)} aria-label="إعادة العدّاد">
          <RotateCcw className="h-5 w-5" aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}

export function AdhkarView({ adhkar }: { adhkar: ResolvedDhikr[] }) {
  const profile = useActiveProfile();
  const update = useApp((s) => s.updateProfile);
  const track = useApp((s) => s.track);
  const items = forAge(adhkar, profile?.ageGroup);
  const cats = ADHKAR_CATEGORIES.filter((c) => items.some((d) => d.category === c.key));
  const [cat, setCat] = useState(cats[0]?.key);
  if (!adhkar.length) return <Unavailable title="الأذكار بانتظار المراجعة العلمية">تُنشر الأذكار بعد التحقق من نصوصها ومصادرها.</Unavailable>;
  const list = items.filter((d) => d.category === cat);

  async function toggleLearned(id: string) {
    if (!profile) return;
    const has = profile.adhkarLearned.includes(id);
    await update(profile.id, (p) => ({ ...p, adhkarLearned: has ? p.adhkarLearned.filter((x) => x !== id) : [...p.adhkarLearned, id] }));
    if (!has) await track(`dhikr:learned:${id}`);
  }

  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="فئات الأذكار" className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c.key} role="tab" type="button" aria-selected={cat === c.key} onClick={() => setCat(c.key)} className={`min-h-12 rounded-full px-4 font-bold ${cat === c.key ? "bg-leaf-strong text-white" : "bg-white text-ink-soft shadow-sm hover:bg-mint"}`}>
            {c.label}
          </button>
        ))}
      </div>
      <ul className="space-y-4">
        {list.map((d) => {
          const learned = profile?.adhkarLearned.includes(d.id) ?? false;
          return (
            <Panel key={d.id} as="li" className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl text-leaf-deep">{d.title}</h2>
                <FavoriteButton itemKey={`dhikr:${d.id}`} title={d.title} href="/adhkar/" />
              </div>
              {d.content ? <p className="hadith-text text-center text-leaf-deep">{d.content}</p> : null}
              {d.quranParts?.map((part) => (
                <div key={part.label} className="rounded-2xl bg-cream p-3">
                  <p className="mb-1 text-sm font-bold text-ink-soft">{part.label}</p>
                  <p className="quran-text text-center text-2xl" lang="ar">
                    {part.ayahs.map((a) => (
                      <span key={a.n}>
                        {a.text} <span className="font-[family-name:var(--font-display)] text-sm text-ink-soft">({a.n})</span>{" "}
                      </span>
                    ))}
                  </p>
                </div>
              ))}
              <p className="text-lg">{d.explanation}</p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">
                    التكرار: {d.repeat === 1 ? "مرة واحدة" : `${d.repeat} مرات`}
                    {d.repeatNote ? <span className="block text-sm font-normal text-ink-soft">{d.repeatNote}</span> : null}
                  </p>
                </div>
                {d.repeat > 1 ? <Counter target={d.repeat} /> : null}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-leaf/10 pt-3 text-sm">
                <div className="text-ink-soft">
                  <p>
                    <span className="font-bold">المصدر: </span>
                    {d.sourceReference}
                  </p>
                  {d.authenticity ? (
                    <p>
                      <span className="font-bold">الدرجة: </span>
                      {d.authenticity}
                    </p>
                  ) : null}
                  <ReviewBadge status={d.reviewStatus} className="mt-1" />
                </div>
                <Button size="sm" variant={learned ? "primary" : "soft"} onClick={() => toggleLearned(d.id)} disabled={!profile} aria-pressed={learned}>
                  <Check className="h-5 w-5" aria-hidden /> {learned ? "حفظته" : "حفظته؟"}
                </Button>
              </div>
            </Panel>
          );
        })}
      </ul>
      <p className="text-center text-sm text-ink-soft">العدّاد للمساعدة على التكرار فقط، ولا نحتسب عليه أي نقاط.</p>
    </div>
  );
}
