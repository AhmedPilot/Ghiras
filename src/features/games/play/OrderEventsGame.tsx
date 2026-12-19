"use client";
import { useMemo, useState } from "react";
import { OrderingActivity } from "@/components/activities/OrderingActivity";
import { Button } from "@/components/ui/Button";
import type { Sequence } from "@/content/schema";
import { shuffle } from "@/lib/random";
import { pickItems, type GameProps } from "../types";
import { RoundHeader } from "./common";

export function OrderEventsGame({ data, difficulty, ageGroup, onComplete }: GameProps<Sequence[]>) {
  const rounds = useMemo(() => shuffle(pickItems(data, ageGroup, difficulty, 2)).slice(0, 3), [data, ageGroup, difficulty]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(false);
  const r = rounds[i];
  if (!r) return <p>لا توجد أنشطة متاحة.</p>;
  return (
    <div className="space-y-4">
      <RoundHeader index={i} total={rounds.length} score={score} />
      <OrderingActivity
        key={r.id}
        prompt={`رتّب: ${r.title}`}
        items={r.items}
        explanation={r.explanation}
        onSolved={(first) => {
          if (first) setScore((s) => s + 1);
          setSolved(true);
        }}
      />
      {solved ? (
        <Button onClick={() => (i + 1 >= rounds.length ? onComplete(score, rounds.length) : (setI(i + 1), setSolved(false)))}>التالي</Button>
      ) : null}
    </div>
  );
}
