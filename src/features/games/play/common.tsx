"use client";
import { Nabta } from "@/components/illustrations/Nabta";
import { Num, ProgressBar } from "@/components/ui/misc";

export function RoundHeader({ index, total, score }: { index: number; total: number; score: number }) {
  return (
    <div className="flex items-center gap-3">
      <ProgressBar value={index / total} label="تقدم اللعبة" />
      <span className="shrink-0 text-sm font-bold text-ink-soft">
        <Num value={Math.min(index + 1, total)} />/<Num value={total} />
      </span>
      <span className="shrink-0 rounded-full bg-sun px-3 text-sm font-extrabold">★ <Num value={score} /></span>
    </div>
  );
}

export function Feedback({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div className={`flex items-start gap-3 rounded-2xl p-4 ${ok ? "bg-mint" : "bg-[#FFF1E8]"}`} role="status">
      <Nabta mood={ok ? "happy" : "encouraging"} className="h-14 w-14 shrink-0" animated={false} />
      <p className="font-bold">{text}</p>
    </div>
  );
}

export const optionClass = (state: "idle" | "right" | "wrong" | "dim") =>
  `flex min-h-14 w-full items-center justify-center rounded-2xl border-2 px-4 py-3 text-center text-lg font-bold transition ${
    state === "right" ? "border-leaf bg-mint" : state === "wrong" ? "border-peach bg-[#FFF1E8]" : state === "dim" ? "border-transparent bg-cream opacity-60" : "border-leaf/20 bg-white hover:border-leaf"
  }`;
