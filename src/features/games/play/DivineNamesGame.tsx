"use client";
import { useMemo, useState } from "react";
import type { DivineName } from "@/content/schema";
import { shuffle } from "@/lib/random";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";
import { pickItems, type GameProps } from "../types";

export function DivineNamesGame({ data, difficulty, ageGroup, onComplete }: GameProps<DivineName[]>) {
  const sound = useApp((s) => s.settings.sound);
  const n = difficulty === "easy" ? 4 : difficulty === "medium" ? 5 : 6;
  const set = useMemo(() => shuffle(pickItems(data, ageGroup, difficulty, n)).slice(0, n), [data, ageGroup, difficulty, n]);
  const meanings = useMemo(() => shuffle(set), [set]);
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [last, setLast] = useState<DivineName | null>(null);

  function pickMeaning(id: string) {
    if (!sel || done.has(id)) return;
    if (id === sel) {
      const next = new Set(done).add(id);
      setDone(next);
      setLast(set.find((x) => x.id === id) ?? null);
      setSel(null);
      playTone("success", sound);
      if (next.size === set.length) window.setTimeout(() => onComplete(Math.max(0, set.length - mistakes), set.length), 700);
    } else {
      setWrong(id);
      setMistakes((m) => m + 1);
      playTone("try", sound);
      window.setTimeout(() => setWrong(null), 700);
    }
  }
  return (
    <div className="space-y-4">
      <p className="font-bold text-ink-soft">اختر اسماً ثم اختر معناه.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <ul className="space-y-2" aria-label="الأسماء">
          {set.map((x) => (
            <li key={x.id}>
              <button type="button" disabled={done.has(x.id)} aria-pressed={sel === x.id} onClick={() => setSel(x.id)} className={`hadith-text min-h-14 w-full rounded-2xl border-2 px-4 font-bold ${done.has(x.id) ? "border-leaf bg-mint" : sel === x.id ? "border-[#5A8DEE] bg-sky-soft" : "border-leaf/20 bg-white"}`}>
                {x.name}
              </button>
            </li>
          ))}
        </ul>
        <ul className="space-y-2" aria-label="المعاني">
          {meanings.map((x) => (
            <li key={x.id}>
              <button type="button" disabled={done.has(x.id) || !sel} onClick={() => pickMeaning(x.id)} className={`min-h-14 w-full rounded-2xl border-2 px-4 py-2 text-start font-bold ${done.has(x.id) ? "border-leaf bg-mint" : wrong === x.id ? "border-peach bg-[#FFF1E8]" : "border-leaf/20 bg-white"}`}>
                {x.meaning}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div aria-live="polite">{last ? <p className="rounded-2xl bg-sky-soft p-3 font-bold">«{last.name}»: {last.meaning} — ورد في {last.ayahRef}</p> : null}</div>
    </div>
  );
}
