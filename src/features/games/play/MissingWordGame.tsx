"use client";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { MissingWord } from "@/content/schema";
import { shuffle } from "@/lib/random";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";
import { pickItems, type GameProps } from "../types";
import { Feedback, RoundHeader, optionClass } from "./common";

export function MissingWordGame({ data, difficulty, ageGroup, onComplete }: GameProps<MissingWord[]>) {
  const sound = useApp((s) => s.settings.sound);
  const rounds = useMemo(() => shuffle(pickItems(data, ageGroup, difficulty)).slice(0, 6).map((r) => ({ ...r, opts: shuffle([r.answer, ...r.distractors]) })), [data, ageGroup, difficulty]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const r = rounds[i];
  if (!r) return <p>لا توجد أسئلة متاحة.</p>;
  const solved = picked.includes(r.answer);
  function choose(o: string) {
    if (solved || picked.includes(o)) return;
    setPicked([...picked, o]);
    if (o === r.answer) {
      if (picked.length === 0) setScore((s) => s + 1);
      playTone("success", sound);
    } else playTone("try", sound);
  }
  return (
    <div className="space-y-4">
      <RoundHeader index={i} total={rounds.length} score={score} />
      <p className="rounded-3xl bg-cream p-5 text-center text-2xl font-bold leading-loose">
        {r.before} <span className="mx-1 inline-block min-w-24 rounded-xl border-b-4 border-dashed border-leaf bg-mint px-3">{solved ? r.answer : "؟"}</span> {r.after}
      </p>
      <div className="grid gap-2 sm:grid-cols-3">
        {r.opts.map((o) => (
          <button key={o} type="button" onClick={() => choose(o)} className={optionClass(solved && o === r.answer ? "right" : picked.includes(o) ? "wrong" : solved ? "dim" : "idle")}>
            {o}
          </button>
        ))}
      </div>
      {picked.length ? <Feedback ok={solved} text={solved ? r.explanation : "حاول مرة أخرى."} /> : null}
      {solved ? (
        <Button onClick={() => (i + 1 >= rounds.length ? onComplete(score, rounds.length) : (setI(i + 1), setPicked([])))}>التالي</Button>
      ) : null}
    </div>
  );
}
