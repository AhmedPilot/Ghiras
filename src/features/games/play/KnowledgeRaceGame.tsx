"use client";
import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CountdownRing } from "@/components/ui/CountdownRing";
import { Toggle } from "@/components/ui/misc";
import type { Question } from "@/content/schema";
import { shuffle } from "@/lib/random";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";
import { pickItems, type GameProps } from "../types";
import { Feedback, RoundHeader, optionClass } from "./common";

const TIME: Record<string, number> = { easy: 30, medium: 20, hard: 15 };

export function KnowledgeRaceGame({ data, difficulty, ageGroup, onComplete }: GameProps<Question[]>) {
  const sound = useApp((s) => s.settings.sound);
  const recordAnswer = useApp((s) => s.recordAnswer);
  const [timed, setTimed] = useState(false);
  const [started, setStarted] = useState(false);
  const rounds = useMemo(
    () => shuffle(pickItems(data, ageGroup, difficulty, 10)).slice(0, 10).map((q) => ({ ...q, order: shuffle(q.options.map((_, k) => k)) })),
    [data, ageGroup, difficulty],
  );
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timeout, setTimeoutHit] = useState(false);
  const [score, setScore] = useState(0);
  const q = rounds[i];
  const onEnd = useCallback(() => setTimeoutHit(true), []);
  if (!q) return <p>لا توجد أسئلة متاحة.</p>;

  if (!started)
    return (
      <div className="space-y-4">
        <Toggle id="timer" checked={timed} onChange={setTimed} label="تفعيل المؤقت" hint={`${TIME[difficulty]} ثانية لكل سؤال. يمكنك اللعب دون مؤقت.`} />
        <Button size="lg" className="w-full" onClick={() => setStarted(true)}>
          انطلق!
        </Button>
      </div>
    );

  const answered = picked !== null || timeout;
  function choose(k: number) {
    if (answered) return;
    setPicked(k);
    const ok = k === q.answerIndex;
    if (ok) setScore((s) => s + 1);
    playTone(ok ? "success" : "try", sound);
    void recordAnswer(q.category, ok);
  }
  function next() {
    if (i + 1 >= rounds.length) return onComplete(score, rounds.length);
    setI(i + 1);
    setPicked(null);
    setTimeoutHit(false);
  }
  return (
    <div className="space-y-4">
      <RoundHeader index={i} total={rounds.length} score={score} />
      <div className="flex items-center gap-4">
        <p className="flex-1 text-xl font-extrabold leading-relaxed">{q.content}</p>
        {timed ? <CountdownRing seconds={TIME[difficulty]} running={!answered} onEnd={onEnd} resetKey={i} /> : null}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.order.map((k) => (
          <button key={k} type="button" onClick={() => choose(k)} className={optionClass(answered && k === q.answerIndex ? "right" : picked === k ? "wrong" : answered ? "dim" : "idle")}>
            {q.options[k]}
          </button>
        ))}
      </div>
      {answered ? (
        <Feedback ok={picked === q.answerIndex} text={`${picked === q.answerIndex ? "إجابة صحيحة!" : timeout && picked === null ? "انتهى الوقت، لا بأس!" : "الإجابة الصحيحة موضحة باللون الأخضر."} ${q.explanation}`} />
      ) : null}
      {answered ? <Button onClick={next}>التالي</Button> : null}
    </div>
  );
}
