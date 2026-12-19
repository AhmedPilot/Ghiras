"use client";
import { Check, Gem, Lock, MapPin } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ChoiceQuiz } from "@/components/ui/ChoiceQuiz";
import type { ChoiceQuestion } from "@/content/schema";

/** Round SVG coordinates so server and browser trig results match during hydration. */
const r2 = (n: number) => Math.round(n * 100) / 100;

type Stop = { id: string; title: string; place?: string; content: string; question: ChoiceQuestion };

/** Shared map-journey engine for «رحلة إلى مكة» and «كنز السيرة». */
export function MapQuestGame({ stops, variant, onComplete }: { stops: Stop[]; variant: "journey" | "treasure"; onComplete: (s: number, t: number) => void }) {
  const [unlocked, setUnlocked] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const W = 320;
  const H = 220;
  const pts = stops.map((_, i) => {
    const t = stops.length > 1 ? i / (stops.length - 1) : 0;
    return { x: W - 30 - t * (W - 60), y: r2(40 + Math.sin(t * Math.PI * 2.2) * 60 + t * 80) };
  });
  const s = active !== null ? stops[active] : null;
  return (
    <div className="space-y-4">
      <div className={`relative overflow-hidden rounded-3xl ${variant === "journey" ? "bg-[#F6EAD0]" : "bg-[#E8F4D8]"}`}>
        <svg viewBox={`0 0 ${W} ${H + 40}`} className="w-full" aria-hidden>
          <path d={pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ")} stroke={variant === "journey" ? "#C9935F" : "#8A5A3B"} strokeWidth="4" strokeDasharray="8 8" fill="none" />
          {variant === "journey" ? <path d="M10 250 C 80 220, 200 240, 330 210 L330 260 L0 260 Z" fill="#EBC98D" /> : <path d="M0 230 C 90 200, 220 250, 330 220 L330 260 L0 260 Z" fill="#7FD1A6" />}
        </svg>
        <ol className="absolute inset-0">
          {stops.map((st, i) => {
            const p = pts[i];
            const isDone = i < unlocked;
            const isOpen = i === unlocked;
            return (
              <li key={st.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / (H + 40)) * 100}%` }}>
                <button
                  type="button"
                  disabled={i > unlocked}
                  onClick={() => setActive(i)}
                  aria-label={`${i + 1}. ${st.title}${i > unlocked ? " (مقفلة)" : isDone ? " (مكتملة)" : ""}`}
                  className={`flex h-12 w-12 items-center justify-center rounded-full shadow-[var(--shadow-soft)] transition ${isDone ? "bg-leaf-strong text-white" : isOpen ? "animate-bob bg-sun text-ink ring-4 ring-white" : "bg-white/70 text-ink-soft"}`}
                >
                  {isDone ? <Check className="h-6 w-6" aria-hidden /> : i > unlocked ? <Lock className="h-5 w-5" aria-hidden /> : variant === "journey" ? <MapPin className="h-6 w-6" aria-hidden /> : <Gem className="h-6 w-6" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      {s ? (
        <div className="space-y-3 rounded-3xl bg-cream p-4" key={s.id}>
          <h3 className="text-xl text-leaf-deep">
            {active! + 1}. {s.title} {s.place ? <span className="text-base text-ink-soft">— {s.place}</span> : null}
          </h3>
          <p className="text-lg leading-8">{s.content}</p>
          {active === unlocked ? (
            <ChoiceQuiz
              items={[s.question]}
              onFinish={(c) => {
                setScore((x) => x + c);
                const next = unlocked + 1;
                setUnlocked(next);
                setActive(null);
                if (next >= stops.length) onComplete(score + c, stops.length);
              }}
            />
          ) : (
            <Button variant="secondary" size="sm" onClick={() => setActive(null)}>
              عودة إلى الخريطة
            </Button>
          )}
        </div>
      ) : (
        <p className="text-center font-bold text-ink-soft">{unlocked < stops.length ? `اضغط على المحطة رقم ${unlocked + 1} لتبدأ` : "أكملت الرحلة!"}</p>
      )}
    </div>
  );
}
