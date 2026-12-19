"use client";
import { Panel } from "@/components/ui/misc";
import type { Question } from "@/content/schema";
import { useApp } from "@/store/app";
import { FamilyChallenge } from "./FamilyChallenge";

export function FamilyPage({ questions }: { questions: Question[] }) {
  const award = useApp((s) => s.award);
  return (
    <Panel as="section">
      <FamilyChallenge questions={questions} onFinished={() => void award({ key: "game:family-challenge:family", kind: "game", scope: "daily", title: "تحدي العائلة", href: "/family/" })} />
    </Panel>
  );
}
