"use client";
import { Check, GripVertical, RotateCcw, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Nabta } from "@/components/illustrations/Nabta";
import { Button } from "@/components/ui/Button";
import { shuffle } from "@/lib/random";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";

/**
 * Put items in the correct order. Two accessible ways:
 *  1) tap items in order (tap a placed item to send it back);
 *  2) drag placed items to reorder (pointer devices).
 */
export function OrderingActivity({ prompt, items, onSolved, explanation }: { prompt: string; items: string[]; onSolved?: (firstTry: boolean) => void; explanation?: string }) {
  const sound = useApp((s) => s.settings.sound);
  const initial = useMemo(() => {
    let s = shuffle(items);
    if (items.length > 1 && s.every((x, i) => x === items[i])) s = [...s.slice(1), s[0]];
    return s;
  }, [items]);
  const [pool, setPool] = useState<string[]>(initial);
  const [answer, setAnswer] = useState<string[]>([]);
  const [checked, setChecked] = useState<boolean[] | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);

  const pick = (item: string) => {
    if (solved) return;
    setChecked(null);
    setPool((p) => p.filter((x) => x !== item));
    setAnswer((a) => [...a, item]);
    playTone("tap", sound);
  };
  const unpick = (item: string) => {
    if (solved) return;
    setChecked(null);
    setAnswer((a) => a.filter((x) => x !== item));
    setPool((p) => [...p, item]);
  };
  const check = () => {
    const res = answer.map((x, i) => x === items[i]);
    setChecked(res);
    setAttempts((n) => n + 1);
    if (res.every(Boolean) && answer.length === items.length) {
      setSolved(true);
      playTone("success", sound);
      onSolved?.(attempts === 0);
    } else playTone("try", sound);
  };
  const reset = () => {
    setPool(shuffle(items));
    setAnswer([]);
    setChecked(null);
    setSolved(false);
  };
  const onDrop = (to: number) => {
    if (drag === null || drag === to) return;
    setAnswer((a) => {
      const copy = [...a];
      const [m] = copy.splice(drag, 1);
      copy.splice(to, 0, m);
      return copy;
    });
    setChecked(null);
    setDrag(null);
  };

  return (
    <div className="space-y-4">
      <p className="text-xl font-bold" id="order-prompt">
        {prompt}
      </p>
      <ol className="min-h-16 space-y-2 rounded-3xl border-2 border-dashed border-leaf/30 bg-mint/40 p-3" aria-label="ترتيبك" data-testid="order-answer">
        {answer.length === 0 ? <li className="p-2 text-center text-ink-soft">اضغط على البطاقات بالترتيب الصحيح</li> : null}
        {answer.map((item, i) => {
          const state = checked?.[i];
          return (
            <li
              key={item}
              draggable={!solved}
              onDragStart={() => setDrag(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(i)}
              className="list-none"
            >
              <button
                type="button"
                onClick={() => unpick(item)}
                className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 text-start text-lg font-bold ${
                  state === true ? "border-leaf bg-white" : state === false ? "border-peach bg-[#FFF1E8]" : "border-transparent bg-white"
                }`}
                aria-label={`${i + 1}. ${item}${solved ? "" : " — اضغط لإرجاعها"}`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf-strong text-white">{i + 1}</span>
                <span className="flex-1">{item}</span>
                {state === true ? <Check className="h-5 w-5 text-leaf" aria-hidden /> : null}
                {!solved ? <GripVertical className="h-5 w-5 text-ink-soft" aria-hidden /> : null}
              </button>
            </li>
          );
        })}
      </ol>
      {pool.length ? (
        <ul className="flex flex-wrap gap-2" aria-labelledby="order-prompt" data-testid="order-pool">
          {pool.map((item) => (
            <li key={item}>
              <button type="button" onClick={() => pick(item)} className="min-h-12 rounded-2xl bg-white px-4 py-2 text-lg font-bold shadow-[var(--shadow-soft)] hover:bg-sun/40">
                {item}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div aria-live="polite">
        {solved ? (
          <div className="flex items-center gap-3 rounded-2xl bg-mint p-4">
            <Nabta mood="celebrating" className="h-14 w-14 shrink-0" animated={false} />
            <p className="font-bold">ترتيب صحيح! {explanation}</p>
          </div>
        ) : checked ? (
          <p className="rounded-2xl bg-[#FFF1E8] p-3 font-bold">البطاقات الخضراء في مكانها الصحيح. رتّب الباقي وحاول مرة أخرى.</p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {!solved ? (
          <Button onClick={check} disabled={pool.length > 0}>
            تحقق
          </Button>
        ) : null}
        {!solved && answer.length ? (
          <Button variant="secondary" onClick={() => unpick(answer[answer.length - 1])}>
            <Undo2 className="h-5 w-5" aria-hidden /> تراجع
          </Button>
        ) : null}
        {solved ? (
          <Button variant="secondary" onClick={reset}>
            <RotateCcw className="h-5 w-5" aria-hidden /> أعد المحاولة
          </Button>
        ) : null}
      </div>
    </div>
  );
}
