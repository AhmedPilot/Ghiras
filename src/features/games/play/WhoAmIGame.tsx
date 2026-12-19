"use client";
import { Lightbulb } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { WhoAmI } from "@/content/schema";
import { shuffle } from "@/lib/random";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";
import { pickItems, type GameProps } from "../types";
import { Feedback, RoundHeader, optionClass } from "./common";

export function WhoAmIGame({ data, difficulty, ageGroup, onComplete }: GameProps<WhoAmI[]>) {
  const sound = useApp((s) => s.settings.sound);
  const rounds = useMemo(() => shuffle(pickItems(data, ageGroup, difficulty)).slice(0, 5).map((r) => ({ ...r, opts: shuffle(r.options) })), [data, ageGroup, difficulty]);
  const [i, setI] = useState(0);
  const [clues, setClues] = useState(1);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const r = rounds[i];
  if (!r) return <p>لا توجد أسئلة متاحة.</p>;
  const solved = picked === r.answer;

  function choose(o: string) {
    if (solved) return;
    setPicked(o);
    if (o === r.answer) {
      setScore((s) => s + Math.max(1, 4 - clues));
      playTone("success", sound);
    } else {
      playTone("try", sound);
      setClues((c) => Math.min(r.clues.length, c + 1));
    }
  }
  function next() {
    if (i + 1 >= rounds.length) return onComplete(score, rounds.length * 3);
    setI(i + 1);
    setClues(1);
    setPicked(null);
  }
  return (
    <div className="space-y-4">
      <RoundHeader index={i} total={rounds.length} score={score} />
      <ol className="space-y-2" aria-live="polite">
        {r.clues.slice(0, clues).map((c, k) => (
          <li key={k} className="flex items-center gap-2 rounded-2xl bg-lilac/15 p-3 text-lg font-bold">
            <Lightbulb className="h-5 w-5 shrink-0 text-[#7b5cf0]" aria-hidden /> {c}
          </li>
        ))}
      </ol>
      {clues < r.clues.length && !solved ? (
        <Button variant="secondary" size="sm" onClick={() => setClues((c) => c + 1)}>
          تلميح آخر
        </Button>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-3">
        {r.opts.map((o) => (
          <button key={o} type="button" onClick={() => choose(o)} className={optionClass(solved && o === r.answer ? "right" : picked === o ? "wrong" : solved ? "dim" : "idle")}>
            {o}
          </button>
        ))}
      </div>
      {picked ? <Feedback ok={solved} text={solved ? `صحيح! ${r.explanation}` : "ليست هذه، إليك تلميح جديد."} /> : null}
      {solved ? <Button onClick={next}>التالي</Button> : null}
    </div>
  );
}
