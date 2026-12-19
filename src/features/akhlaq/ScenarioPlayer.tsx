"use client";
import { useEffect, useState } from "react";
import { Nabta } from "@/components/illustrations/Nabta";
import { Scene } from "@/components/illustrations/Scene";
import { Button, LinkButton } from "@/components/ui/Button";
import { FavoriteButton, Panel, ReviewBadge } from "@/components/ui/misc";
import { NarrateButton } from "@/components/ui/Narrate";
import type { Scenario } from "@/content/schema";
import { shuffle } from "@/lib/random";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";

const LETTERS = ["أ", "ب", "ج", "د"];

export function ScenarioPlayer({ scenario, nextSlug }: { scenario: Scenario; nextSlug?: string }) {
  const award = useApp((s) => s.award);
  const recordAnswer = useApp((s) => s.recordAnswer);
  const sound = useApp((s) => s.settings.sound);
  const [chosen, setChosen] = useState<number[]>([]);
  // Shuffle after mount so the server-rendered HTML matches the first client render.
  const [options, setOptions] = useState(() => scenario.options.map((o, i) => ({ ...o, i })));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only shuffle after hydration
    setOptions(shuffle(scenario.options.map((o, i) => ({ ...o, i }))));
  }, [scenario]);
  const href = `/akhlaq/${scenario.slug}/`;
  const solved = chosen.some((i) => scenario.options[i].best);
  const last = chosen.length ? scenario.options[chosen[chosen.length - 1]] : null;

  async function choose(i: number) {
    if (solved || chosen.includes(i)) return;
    const next = [...chosen, i];
    setChosen(next);
    const best = scenario.options[i].best;
    playTone(best ? "success" : "try", sound);
    if (next.length === 1) await recordAnswer("akhlaq", best);
    if (best) await award({ key: `akhlaq:${scenario.slug}`, kind: "lesson", title: scenario.title, href });
  }

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold text-peach">ماذا تفعل لو؟ • {scenario.topic}</p>
          <h1 className="text-3xl text-leaf-deep">{scenario.title}</h1>
        </div>
        <FavoriteButton itemKey={`akhlaq:${scenario.slug}`} title={scenario.title} href={href} />
      </header>
      <Panel className="overflow-hidden p-0" as="section">
        <Scene name={scenario.scene} className="aspect-[2/1] w-full" />
        <div className="space-y-4 p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <p className="text-2xl font-extrabold leading-relaxed" id="scenario-q">
              {scenario.content}
            </p>
            <NarrateButton text={scenario.content} />
          </div>
          <div className="grid gap-3" role="group" aria-labelledby="scenario-q">
            {options.map((o, idx) => {
              const picked = chosen.includes(o.i);
              return (
                <button
                  key={o.i}
                  type="button"
                  onClick={() => choose(o.i)}
                  disabled={solved && !picked}
                  aria-pressed={picked}
                  className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-start text-lg font-bold transition ${
                    picked ? (o.best ? "border-leaf bg-mint" : "border-peach/70 bg-[#FFF1E8]") : "border-leaf/20 bg-white hover:border-leaf"
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream font-extrabold">{LETTERS[idx]}</span>
                  {o.text}
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {last ? (
              <div className={`flex items-start gap-3 rounded-3xl p-4 ${last.best ? "bg-mint" : "bg-[#FFF1E8]"}`}>
                <Nabta mood={last.best ? "celebrating" : "encouraging"} className="h-16 w-16 shrink-0" animated={false} />
                <div>
                  <p className="text-lg font-bold">{last.feedback}</p>
                  {!last.best ? <p className="mt-1 text-sm">جرّب خياراً آخر.</p> : null}
                </div>
              </div>
            ) : null}
          </div>
          {solved ? (
            <div className="space-y-3 rounded-3xl bg-sky-soft p-4">
              <p className="text-lg">
                <span className="font-extrabold text-leaf-deep">نصيحة: </span>
                {scenario.advice}
              </p>
              {scenario.reference ? (
                <div className="rounded-2xl bg-white p-3">
                  <p className="hadith-text text-leaf-deep">{scenario.reference.text}</p>
                  <p className="text-sm text-ink-soft">{scenario.reference.source}</p>
                  <ReviewBadge status={scenario.reference.reviewStatus} />
                </div>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {nextSlug ? <LinkButton href={`/akhlaq/${nextSlug}/`}>الموقف التالي</LinkButton> : null}
                <LinkButton href="/akhlaq/" variant="secondary">
                  كل المواقف
                </LinkButton>
                <Button variant="ghost" onClick={() => setChosen([])}>
                  أعد المحاولة
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </Panel>
    </article>
  );
}
