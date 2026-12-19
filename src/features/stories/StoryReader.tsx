"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Nabta } from "@/components/illustrations/Nabta";
import { Scene } from "@/components/illustrations/Scene";
import { Button, LinkButton } from "@/components/ui/Button";
import { ChoiceQuiz } from "@/components/ui/ChoiceQuiz";
import { FavoriteButton, Panel, ProgressBar, ReviewBadge } from "@/components/ui/misc";
import { NarrateButton } from "@/components/ui/Narrate";
import type { Story } from "@/content/schema";
import { useApp } from "@/store/app";

export function StoryReader({ story }: { story: Story }) {
  const award = useApp((s) => s.award);
  const addRecent = useApp((s) => s.addRecent);
  const [page, setPage] = useState(0);
  const [stage, setStage] = useState<"read" | "moral" | "quiz" | "done">("read");
  const [qAnswer, setQAnswer] = useState<number | null>(null);
  const href = `/stories/${story.slug}/`;
  const ch = story.chapters[page];

  useEffect(() => {
    void addRecent({ key: `story:${story.slug}`, title: story.title, href });
  }, [addRecent, story, href]);

  return (
    <article className="mx-auto max-w-3xl space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl text-leaf-deep">{story.title}</h1>
          <p className="text-ink-soft">{story.learningObjective}</p>
          <ReviewBadge status={story.reviewStatus} className="mt-1" />
        </div>
        <FavoriteButton itemKey={`story:${story.slug}`} title={story.title} href={href} />
      </header>

      {stage === "read" && (
        <Panel as="section" className="overflow-hidden p-0">
          <Scene name={ch.scene} className="aspect-[2/1] w-full" label={`مشهد: ${ch.title}`} />
          <div className="space-y-4 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <ProgressBar value={(page + 1) / story.chapters.length} label="تقدم القصة" />
              <span className="shrink-0 font-bold text-ink-soft">
                {page + 1}/{story.chapters.length}
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-2xl text-leaf-deep" aria-live="polite">
                {ch.title}
              </h2>
              <NarrateButton text={`${ch.title}. ${ch.content.replace(/﴿[^﴾]*﴾/g, "")}`} />
            </div>
            <p className="text-xl leading-10">{ch.content}</p>
            <p className="text-sm text-ink-soft">المرجع: {ch.references.join("، ")}</p>
            {ch.question ? (
              <div className="rounded-3xl bg-sky-soft p-4">
                <p className="font-bold">{ch.question.prompt}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ch.question.options.map((o, i) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => setQAnswer(i)}
                      className={`min-h-12 rounded-2xl border-2 px-4 font-bold ${qAnswer === i ? (i === ch.question!.answerIndex ? "border-leaf bg-mint" : "border-peach bg-[#FFF1E8]") : "border-transparent bg-white"}`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
                <p aria-live="polite" className="mt-2 min-h-6 font-bold">
                  {qAnswer === null ? "" : qAnswer === ch.question.answerIndex ? `أحسنت! ${ch.question.explanation}` : "فكّر مرة أخرى، يمكنك المحاولة من جديد."}
                </p>
              </div>
            ) : null}
            <div className="flex justify-between gap-3">
              <Button variant="secondary" onClick={() => { setQAnswer(null); setPage((p) => p - 1); }} disabled={page === 0}>
                <ChevronRight className="h-5 w-5" aria-hidden /> السابق
              </Button>
              {page < story.chapters.length - 1 ? (
                <Button onClick={() => { setQAnswer(null); setPage((p) => p + 1); }}>
                  التالي <ChevronLeft className="h-5 w-5" aria-hidden />
                </Button>
              ) : (
                <Button variant="sun" onClick={() => setStage("moral")}>
                  ماذا تعلمنا؟
                </Button>
              )}
            </div>
          </div>
        </Panel>
      )}

      {stage === "moral" && (
        <Panel as="section" className="space-y-4">
          <div className="flex items-center gap-3">
            <Nabta mood="reading" className="h-24 w-24 shrink-0" />
            <div>
              <h2 className="text-2xl text-leaf-deep">الدرس المستفاد</h2>
              <p className="text-xl leading-9">{story.moral}</p>
            </div>
          </div>
          <div className="rounded-3xl bg-[#FFF8E6] p-4">
            <h3 className="text-lg text-leaf-deep">في حياتي</h3>
            <p className="text-lg">{story.application}</p>
          </div>
          <div className="flex justify-end">
            <Button onClick={() => setStage("quiz")}>الاختبار النهائي</Button>
          </div>
        </Panel>
      )}

      {stage === "quiz" && (
        <Panel as="section">
          <ChoiceQuiz
            title="الاختبار النهائي"
            items={story.assessment.map((q) => ({ ...q, topic: "prophets" }))}
            onFinish={async () => {
              await award({ key: `story:${story.slug}`, kind: "story", title: story.title, href, silent: true });
              await award({ key: `quiz:story:${story.slug}`, kind: "quiz" });
              setStage("done");
            }}
          />
        </Panel>
      )}

      {stage === "done" && (
        <Panel as="section" className="flex flex-col items-center gap-3 text-center">
          <Nabta mood="celebrating" className="h-36 w-36" />
          <h2 className="text-2xl text-leaf-deep">أحسنت! أنهيت القصة</h2>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={() => { setQAnswer(null); setPage(0); setStage("read"); }}>
              اقرأ مرة أخرى
            </Button>
            <LinkButton href="/stories/">قصص أخرى</LinkButton>
          </div>
        </Panel>
      )}

      <details className="rounded-2xl bg-white/70 p-4 text-sm">
        <summary className="cursor-pointer font-bold">المصادر</summary>
        <p className="mt-2">{story.sourceName}: {story.sourceReference}</p>
        <p className="mt-1 text-ink-soft">نص القصة صياغة تعليمية مبسطة للأطفال، والآيات المقتبسة بين الأقواس ﴿ ﴾ من القرآن الكريم. لا نصوّر الأنبياء عليهم السلام، والرسوم للمناظر فقط.</p>
      </details>
    </article>
  );
}
