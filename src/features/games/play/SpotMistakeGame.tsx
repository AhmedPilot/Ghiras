"use client";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { SpotMistake } from "@/content/schema";
import { shuffle } from "@/lib/random";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";
import { pickItems, type GameProps } from "../types";
import { Feedback, RoundHeader, optionClass } from "./common";

export function SpotMistakeGame({ data, difficulty, ageGroup, onComplete }: GameProps<SpotMistake[]>) {
  const sound = useApp((s) => s.settings.sound);
  const rounds = useMemo(() => shuffle(pickItems(data, ageGroup, difficulty)).slice(0, 5).map((r) => ({ ...r, st: shuffle(r.statements) })), [data, ageGroup, difficulty]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const r = rounds[i];
  if (!r) return <p>لا توجد مواقف متاحة.</p>;
  const solved = picked.some((k) => r.st[k].mistake);
  function choose(k: number) {
    if (solved || picked.includes(k)) return;
    setPicked([...picked, k]);
    if (r.st[k].mistake) {
      if (!picked.length) setScore((s) => s + 1);
      playTone("success", sound);
    } else playTone("try", sound);
  }
  return (
    <div className="space-y-4">
      <RoundHeader index={i} total={rounds.length} score={score} />
      <p className="text-xl font-extrabold text-leaf-deep">{r.situation}</p>
      <p className="font-bold text-ink-soft">أي تصرف خاطئ؟</p>
      <div className="grid gap-2">
        {r.st.map((s, k) => (
          <button key={k} type="button" onClick={() => choose(k)} className={optionClass(picked.includes(k) ? (s.mistake ? "right" : "wrong") : solved ? "dim" : "idle")}>
            {s.text}
          </button>
        ))}
      </div>
      {picked.length ? <Feedback ok={solved} text={solved ? `وجدته! ${r.explanation}` : "هذا تصرف جيد! ابحث عن التصرف الخاطئ."} /> : null}
      {solved ? <Button onClick={() => (i + 1 >= rounds.length ? onComplete(score, rounds.length) : (setI(i + 1), setPicked([])))}>التالي</Button> : null}
    </div>
  );
}
