"use client";
import { Volume2 } from "lucide-react";
import { useApp } from "@/store/app";

/**
 * Optional narration of EDUCATIONAL text using the device's speech engine.
 * Never used for Quranic text (Quran is only ever recited by verified human reciters).
 */
export function NarrateButton({ text }: { text: string }) {
  const enabled = useApp((s) => s.settings.narration);
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  return (
    <button
      type="button"
      onClick={() => {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "ar";
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
      }}
      className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-sky-soft text-leaf-deep hover:bg-sky/30"
      aria-label="استمع إلى النص"
    >
      <Volume2 className="h-6 w-6" aria-hidden />
    </button>
  );
}
