"use client";
import { Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CategoryArt, type CategoryKey } from "@/components/illustrations/CategoryArt";
import type { MemoryPair } from "@/content/schema";
import { shuffle } from "@/lib/random";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";
import type { GameProps } from "../types";

const ICON_ART: Record<string, CategoryKey> = {
  star: "favorites", mosque: "prayer", hands: "akhlaq", moon: "adhkar", kaaba: "prayer", dawn: "challenges", sun: "achievements", sunset: "garden", night: "adhkar",
  boat: "stories", whale: "wudu", staff: "learn", ant: "garden", well: "wudu", plate: "home", sparkle: "favorites", cloud: "wudu", door: "home",
};

type Card = { id: string; pair: string; text: string; icon: string; side: "a" | "b" };

export function MemoryGame({ data, difficulty, onComplete }: GameProps<MemoryPair[]>) {
  const sound = useApp((s) => s.settings.sound);
  const pairsCount = difficulty === "easy" ? 4 : difficulty === "medium" ? 6 : 8;
  const cards = useMemo(() => {
    const pairs = shuffle(data).slice(0, pairsCount);
    return shuffle(pairs.flatMap<Card>((p) => [
      { id: `${p.id}-a`, pair: p.id, text: p.a, icon: p.icon, side: "a" },
      { id: `${p.id}-b`, pair: p.id, text: p.b, icon: p.icon, side: "b" },
    ]));
  }, [data, pairsCount]);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open.map((id) => cards.find((c) => c.id === id)!);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resolves a pair once two cards are face up
    setMoves((m) => m + 1);
    if (a.pair === b.pair) {
      playTone("success", sound);
      const next = new Set(matched).add(a.pair);
      setMatched(next);
      setOpen([]);
      if (next.size === pairsCount) window.setTimeout(() => onComplete(pairsCount, pairsCount), 600);
    } else {
      const id = window.setTimeout(() => setOpen([]), 900);
      return () => window.clearTimeout(id);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-3">
      <p className="font-bold text-ink-soft">
        الأزواج: {matched.size}/{pairsCount} • المحاولات: {moves}
      </p>
      <div className={`grid gap-2 ${pairsCount <= 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3 sm:grid-cols-4"}`}>
        {cards.map((c) => {
          const shown = open.includes(c.id) || matched.has(c.pair);
          return (
            <button
              key={c.id}
              type="button"
              disabled={shown || open.length === 2}
              onClick={() => {
                playTone("tap", sound);
                setOpen((o) => [...o, c.id]);
              }}
              aria-label={shown ? c.text : "بطاقة مقلوبة"}
              className={`flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-2xl p-2 text-center font-extrabold shadow-[var(--shadow-soft)] transition ${
                matched.has(c.pair) ? "bg-mint ring-2 ring-leaf" : shown ? "bg-white" : "bg-gradient-to-br from-leaf to-leaf-deep text-white hover:scale-[1.03]"
              }`}
            >
              {shown ? (
                <>
                  <CategoryArt name={ICON_ART[c.icon] ?? "favorites"} className="h-12 w-12" />
                  <span className={c.side === "a" ? "text-lg text-leaf-deep" : "text-base"}>{c.text}</span>
                </>
              ) : (
                <Sparkles className="h-8 w-8 text-sun" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
