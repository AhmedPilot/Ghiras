"use client";
import { Droplets } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { Nabta } from "@/components/illustrations/Nabta";
import { useT } from "@/i18n";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";
import { Button } from "./Button";

/** Gentle success overlay shown after new learning points or achievements. */
export function Celebration() {
  const t = useT();
  const c = useApp((s) => s.celebration);
  const dismiss = useApp((s) => s.dismissCelebration);
  const sound = useApp((s) => s.settings.sound);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!c) return;
    playTone(c.achievements.length ? "celebrate" : "success", sound);
    const timer = window.setTimeout(dismiss, c.achievements.length || c.levelUp ? 6500 : 4500);
    return () => window.clearTimeout(timer);
  }, [c, dismiss, sound]);

  return (
    <AnimatePresence>
      {c ? (
        <motion.div
          key={c.id}
          initial={reduce ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: 40 }}
          className="fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-md items-center gap-3 rounded-[2rem] bg-white p-4 shadow-[var(--shadow-float)] ring-2 ring-sun md:bottom-8"
          role="status"
          aria-live="polite"
        >
          <Nabta mood="celebrating" className="h-20 w-20 shrink-0" />
          <div className="flex-1">
            <p className="text-lg font-extrabold text-leaf-deep">{c.points ? t.rewards.earned(c.points) : t.rewards.great}</p>
            {c.points ? (
              <p className="mt-1 flex items-start gap-1 font-bold text-[#1F5F8B]">
                <Droplets className="mt-0.5 h-5 w-5 shrink-0 text-sky" aria-hidden />
                {t.rewards.water}
              </p>
            ) : null}
            {c.levelUp ? <p className="mt-1 font-extrabold text-leaf-deep">{t.rewards.levelUp(c.levelUp)}</p> : null}
            {c.achievements.map((a) => (
              <p key={a.id} className="mt-1 font-bold text-[#b07a00]">
                {t.rewards.newAchievement} «{a.title}»
              </p>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={dismiss}>
            {t.app.close}
          </Button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
