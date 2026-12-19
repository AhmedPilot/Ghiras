"use client";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Nabta } from "@/components/illustrations/Nabta";
import { Button, LinkButton } from "@/components/ui/Button";
import { Panel } from "@/components/ui/misc";
import { useT } from "@/i18n";
import { useActiveProfile, useApp } from "@/store/app";
import type { GameMeta } from "./registry";
import type { Difficulty } from "./types";

const DIFF_LABEL: Record<Difficulty, string> = { easy: "سهل", medium: "متوسط", hard: "صعب" };

export function GameShell({ meta, children }: { meta: GameMeta; children: (args: { difficulty: Difficulty; ageGroup: import("@/content/schema").AgeGroup; onComplete: (s: number, t: number) => void; round: number }) => ReactNode }) {
  const t = useT();
  const profile = useActiveProfile();
  const award = useApp((s) => s.award);
  const [phase, setPhase] = useState<"intro" | "play" | "result">("intro");
  const [tutorial, setTutorial] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>(profile?.preferences.difficulty ?? "easy");
  const [result, setResult] = useState<{ score: number; total: number; awarded: boolean } | null>(null);
  const [round, setRound] = useState(0);
  const href = `/games/${meta.slug}/`;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- profile loads asynchronously from IndexedDB
    if (profile) setDifficulty(profile.preferences.difficulty);
  }, [profile?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function onComplete(score: number, total: number) {
    const awarded = await award({ key: `game:${meta.slug}:${difficulty}`, kind: "game", scope: "daily", title: meta.title, href, stat: "games" });
    setResult({ score, total, awarded });
    setPhase("result");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex items-center gap-4 rounded-[2rem] p-5 text-white shadow-[var(--shadow-soft)]" style={{ background: meta.color }}>
        <meta.Icon className="h-14 w-14 shrink-0 drop-shadow" aria-hidden />
        <div>
          <h1 className="text-3xl text-white drop-shadow-sm">{meta.title}</h1>
          <p className="font-bold text-white/95">{meta.short}</p>
        </div>
      </header>

      {phase === "intro" && (
        <Panel as="section" className="space-y-5">
          <h2 className="text-xl text-leaf-deep">كيف ألعب؟</h2>
          <div className="flex items-center gap-4 rounded-3xl bg-mint/60 p-4" aria-live="polite">
            <Nabta mood={tutorial === meta.instructions.length - 1 ? "celebrating" : "thinking"} className="h-20 w-20 shrink-0" animated={false} />
            <div className="flex-1">
              <p className="text-sm font-bold text-ink-soft">
                الخطوة {tutorial + 1} من {meta.instructions.length}
              </p>
              <p className="text-lg font-bold">{meta.instructions[tutorial]}</p>
            </div>
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" size="sm" onClick={() => setTutorial((x) => Math.max(0, x - 1))} disabled={tutorial === 0}>
              <ChevronRight className="h-5 w-5" aria-hidden /> {t.app.previous}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setTutorial((x) => Math.min(meta.instructions.length - 1, x + 1))} disabled={tutorial === meta.instructions.length - 1}>
              {t.app.next} <ChevronLeft className="h-5 w-5" aria-hidden />
            </Button>
          </div>
          {meta.difficulties ? (
            <fieldset>
              <legend className="mb-2 font-bold">المستوى</legend>
              <div className="flex gap-2">
                {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                  <button key={d} type="button" aria-pressed={difficulty === d} onClick={() => setDifficulty(d)} className={`min-h-12 flex-1 rounded-full font-bold ${difficulty === d ? "bg-leaf-strong text-white" : "bg-mint"}`}>
                    {DIFF_LABEL[d]}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : null}
          <Button size="lg" className="w-full" onClick={() => setPhase("play")} data-testid="start-game">
            {t.app.start}
          </Button>
        </Panel>
      )}

      {phase === "play" && (
        <Panel as="section" className="space-y-4">
          {children({ difficulty, ageGroup: profile?.ageGroup ?? "buds", onComplete, round })}
        </Panel>
      )}

      {phase === "result" && result && (
        <Panel as="section" className="flex flex-col items-center gap-3 text-center" aria-live="polite">
          <Nabta mood="celebrating" className="h-36 w-36" />
          <h2 className="text-3xl text-leaf-deep" data-testid="game-result">
            {result.total ? t.quiz.result(result.score, result.total) : "أحسنت!"}
          </h2>
          <p className="font-bold text-ink-soft">{result.awarded ? "حصلت على نقاط تعلم وماء لحديقتك!" : "لعبت هذه اللعبة بهذا المستوى اليوم. اللعب للمتعة والمراجعة!"}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              onClick={() => {
                setRound((r) => r + 1);
                setPhase("play");
              }}
            >
              <RotateCcw className="h-5 w-5" aria-hidden /> {t.app.replay}
            </Button>
            <Button variant="secondary" onClick={() => setPhase("intro")}>
              غيّر المستوى
            </Button>
            <LinkButton href="/games/" variant="ghost">
              ألعاب أخرى
            </LinkButton>
          </div>
        </Panel>
      )}
    </div>
  );
}
