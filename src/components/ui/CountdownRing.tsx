"use client";
import { useEffect, useRef, useState } from "react";

/** Visually engaging circular countdown. Calls onEnd once when time runs out. */
export function CountdownRing({ seconds, running, onEnd, resetKey, size = 88 }: { seconds: number; running: boolean; onEnd: () => void; resetKey: unknown; size?: number }) {
  const [left, setLeft] = useState(seconds);
  const ended = useRef(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restart the timer when a new round begins
    setLeft(seconds);
    ended.current = false;
  }, [seconds, resetKey]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 0.1)), 100);
    return () => window.clearInterval(id);
  }, [running, resetKey]);
  useEffect(() => {
    if (left <= 0 && !ended.current && running) {
      ended.current = true;
      onEnd();
    }
  }, [left, running, onEnd]);
  const r = 40;
  const c = 2 * Math.PI * r;
  const frac = left / seconds;
  const color = frac > 0.5 ? "#26966B" : frac > 0.25 ? "#FFD166" : "#FF9F68";
  return (
    <div className="relative" style={{ width: size, height: size }} role="timer" aria-label={`الوقت المتبقي ${Math.ceil(left)} ثانية`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={r} fill="#fff" stroke="#DDF6E8" strokeWidth="10" />
        <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} style={{ transition: "stroke-dashoffset 0.1s linear, stroke 0.3s" }} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-[family-name:var(--font-display)] text-2xl font-extrabold text-leaf-deep">{Math.ceil(left)}</span>
    </div>
  );
}
