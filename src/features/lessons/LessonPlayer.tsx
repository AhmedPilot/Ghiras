"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { OrderingActivity } from "@/components/activities/OrderingActivity";
import { LessonArt } from "@/components/illustrations/LessonArt";
import { Nabta } from "@/components/illustrations/Nabta";
import { Button, LinkButton } from "@/components/ui/Button";
import { ChoiceQuiz } from "@/components/ui/ChoiceQuiz";
import { FavoriteButton, Panel, ProgressBar, ReviewBadge, SourceNote } from "@/components/ui/misc";
import { NarrateButton } from "@/components/ui/Narrate";
import type { Lesson } from "@/content/schema";
import { useApp } from "@/store/app";

type Phase = "steps" | "order" | "quiz" | "done";

export function LessonPlayer({ lesson, base, nextHref }: { lesson: Lesson; base: string; nextHref?: string }) {
  const award = useApp((s) => s.award);
  const addRecent = useApp((s) => s.addRecent);
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>("steps");
  const href = `${base}/${lesson.id}/`;
  const step = lesson.steps[i];

  useEffect(() => {
    void addRecent({ key: `lesson:${lesson.module}:${lesson.id}`, title: lesson.title, href });
  }, [addRecent, lesson, href]);

  const afterSteps = () => setPhase(lesson.ordering ? "order" : "quiz");

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl text-leaf-deep">{lesson.title}</h1>
          <p className="text-ink-soft">{lesson.learningObjective}</p>
          <ReviewBadge status={lesson.reviewStatus} className="mt-1" />
        </div>
        <FavoriteButton itemKey={`lesson:${lesson.module}:${lesson.id}`} title={lesson.title} href={href} />
      </div>

      {phase === "steps" && (
        <Panel className="space-y-4" as="section">
          <div className="flex items-center gap-3">
            <ProgressBar value={(i + 1) / lesson.steps.length} label="تقدم الدرس" />
            <span className="shrink-0 font-bold text-ink-soft">
              {i + 1}/{lesson.steps.length}
            </span>
          </div>
          <LessonArt name={step.illustration ?? lesson.illustration} className="mx-auto aspect-[5/3] w-full max-w-md" />
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-2xl text-leaf-deep" aria-live="polite">
              {step.title}
            </h2>
            <NarrateButton text={`${step.title}. ${step.content}`} />
          </div>
          <p className="text-xl leading-9">{step.content}</p>
          {step.say ? (
            <div className="rounded-3xl bg-sky-soft p-5">
              <p className="mb-1 text-sm font-bold text-ink-soft">نقول:</p>
              <p className="hadith-text text-leaf-deep">{step.say.text}</p>
              <SourceNote>{step.say.reference}</SourceNote>
            </div>
          ) : null}
          {step.note ? <p className="rounded-2xl bg-[#FFF8E6] p-3 text-sm leading-7">{step.note}</p> : null}
          <div className="flex justify-between gap-3 pt-2">
            <Button variant="secondary" onClick={() => setI((x) => x - 1)} disabled={i === 0}>
              <ChevronRight className="h-5 w-5" aria-hidden /> السابق
            </Button>
            {i < lesson.steps.length - 1 ? (
              <Button onClick={() => setI((x) => x + 1)}>
                التالي <ChevronLeft className="h-5 w-5" aria-hidden />
              </Button>
            ) : (
              <Button variant="sun" onClick={afterSteps}>
                لنتدرّب!
              </Button>
            )}
          </div>
        </Panel>
      )}

      {phase === "order" && lesson.ordering ? (
        <Panel as="section" className="space-y-4">
          <OrderingActivity prompt={lesson.ordering.prompt} items={lesson.ordering.items} onSolved={() => undefined} />
          <div className="flex justify-end">
            <Button onClick={() => setPhase("quiz")}>إلى الاختبار القصير</Button>
          </div>
        </Panel>
      ) : null}

      {phase === "quiz" && (
        <Panel as="section">
          <ChoiceQuiz
            title="اختبار قصير"
            items={lesson.quiz.map((q) => ({ ...q, topic: lesson.module }))}
            onFinish={async () => {
              await award({ key: `lesson:${lesson.module}:${lesson.id}`, kind: "lesson", title: lesson.title, href, silent: true });
              await award({ key: `quiz:${lesson.module}:${lesson.id}`, kind: "quiz" });
              setPhase("done");
            }}
          />
        </Panel>
      )}

      {phase === "done" && (
        <Panel as="section" className="flex flex-col items-center gap-3 text-center">
          <Nabta mood="celebrating" className="h-36 w-36" />
          <h2 className="text-2xl text-leaf-deep">أحسنت! أكملت الدرس</h2>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={() => { setI(0); setPhase("steps"); }}>
              راجع الدرس
            </Button>
            {nextHref ? <LinkButton href={nextHref}>الدرس التالي</LinkButton> : <LinkButton href={`${base}/`}>كل الدروس</LinkButton>}
          </div>
        </Panel>
      )}

      <details className="rounded-2xl bg-white/70 p-4 text-sm">
        <summary className="cursor-pointer font-bold">المصادر</summary>
        <p className="mt-2">{lesson.sourceName}</p>
        <p>{lesson.sourceReference}</p>
      </details>
    </div>
  );
}
