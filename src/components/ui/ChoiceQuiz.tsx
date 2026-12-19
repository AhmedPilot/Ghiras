"use client";
import { Check, RotateCcw, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Nabta } from "@/components/illustrations/Nabta";
import { useT } from "@/i18n";
import { shuffle } from "@/lib/random";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";
import { Button } from "./Button";
import { Num, ProgressBar } from "./misc";

export type QuizItem = { prompt: string; options: string[]; answerIndex: number; explanation: string; topic?: string };

type Props = {
  items: QuizItem[];
  onFinish?: (correctFirstTry: number, total: number) => void;
  shuffleOptions?: boolean;
  title?: string;
};

/**
 * Child-friendly multiple choice: wrong answers are never shamed; the child
 * can try again, and the explanation is shown once the right answer is found.
 */
export function ChoiceQuiz({ items, onFinish, shuffleOptions = true, title }: Props) {
  const t = useT();
  const sound = useApp((s) => s.settings.sound);
  const recordAnswer = useApp((s) => s.recordAnswer);
  const prepared = useMemo(
    () =>
      items.map((q) => {
        const order = shuffleOptions ? shuffle(q.options.map((_, i) => i)) : q.options.map((_, i) => i);
        return { ...q, order };
      }),
    [items, shuffleOptions],
  );
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = prepared[index];

  function choose(original: number) {
    if (solved || wrong.includes(original)) return;
    if (original === q.answerIndex) {
      setSolved(true);
      if (wrong.length === 0) setScore((s) => s + 1);
      playTone("success", sound);
      if (q.topic) void recordAnswer(q.topic, wrong.length === 0);
    } else {
      setWrong((w) => [...w, original]);
      playTone("try", sound);
    }
  }

  function next() {
    if (index + 1 >= prepared.length) {
      setFinished(true);
      onFinish?.(score, prepared.length);
      return;
    }
    setIndex(index + 1);
    setWrong([]);
    setSolved(false);
  }

  function restart() {
    setIndex(0);
    setWrong([]);
    setSolved(false);
    setScore(0);
    setFinished(false);
  }

  if (!q) return null;

  if (finished)
    return (
      <div className="flex flex-col items-center gap-4 text-center" aria-live="polite">
        <Nabta mood="celebrating" className="h-36 w-36" />
        <p className="text-2xl font-extrabold text-leaf-deep">{t.quiz.result(score, prepared.length)}</p>
        <Button variant="secondary" onClick={restart}>
          <RotateCcw className="h-5 w-5" aria-hidden />
          {t.app.retry}
        </Button>
      </div>
    );

  return (
    <div className="flex flex-col gap-4">
      {title ? <h3 className="text-xl text-leaf-deep">{title}</h3> : null}
      <div className="flex items-center gap-3">
        <ProgressBar value={(index + (solved ? 1 : 0)) / prepared.length} label="تقدم الأسئلة" />
        <span className="shrink-0 text-sm font-bold text-ink-soft">
          <Num value={index + 1} /> / <Num value={prepared.length} />
        </span>
      </div>
      <p className="text-xl font-bold leading-relaxed" id={`q-${index}`}>
        {q.prompt}
      </p>
      <div className="grid gap-3" role="group" aria-labelledby={`q-${index}`}>
        {q.order.map((orig) => {
          const isWrong = wrong.includes(orig);
          const isRight = solved && orig === q.answerIndex;
          return (
            <button
              key={orig}
              type="button"
              onClick={() => choose(orig)}
              disabled={isWrong || (solved && !isRight)}
              aria-pressed={isRight || isWrong}
              className={`flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 px-5 py-3 text-start text-lg font-bold transition ${
                isRight ? "border-leaf bg-mint text-leaf-deep" : isWrong ? "border-peach/60 bg-[#FFF1E8] text-ink-soft opacity-80" : "border-leaf/20 bg-white hover:border-leaf hover:bg-mint/40"
              }`}
            >
              <span>{q.options[orig]}</span>
              {isRight ? <Check className="h-6 w-6 text-leaf" aria-label="صحيح" /> : isWrong ? <X className="h-6 w-6 text-peach" aria-label="ليست هذه" /> : null}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="min-h-6">
        {solved ? (
          <div className="flex items-start gap-3 rounded-2xl bg-mint p-4">
            <Nabta mood="happy" className="h-14 w-14 shrink-0" animated={false} />
            <div>
              <p className="font-extrabold text-leaf-deep">{t.quiz.correct}</p>
              <p>{q.explanation}</p>
            </div>
          </div>
        ) : wrong.length ? (
          <div className="flex items-center gap-3 rounded-2xl bg-[#FFF1E8] p-4">
            <Nabta mood="encouraging" className="h-14 w-14 shrink-0" animated={false} />
            <p className="font-bold">{t.quiz.tryAgain}</p>
          </div>
        ) : null}
      </div>
      {solved ? (
        <Button onClick={next} size="lg" className="self-center">
          {t.app.next}
        </Button>
      ) : null}
    </div>
  );
}
