import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import type { Lesson } from "@/content/schema";
import { LessonPlayer } from "@/features/lessons/LessonPlayer";
import data from "@/generated/wudu.json";

const lessons = data as Lesson[];
export const dynamicParams = false;

export function generateStaticParams() {
  return lessons.length ? lessons.map((l) => ({ lesson: l.id })) : [{ lesson: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const { lesson } = await params;
  return { title: lessons.find((l) => l.id === lesson)?.title ?? "وضوئي" };
}

export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson: id } = await params;
  const idx = lessons.findIndex((l) => l.id === id);
  if (idx < 0) notFound();
  const next = lessons[idx + 1];
  return (
    <>
      <PageHeader title="" back={{ href: "/wudu/", label: "وضوئي" }} />
      <LessonPlayer lesson={lessons[idx]} base="/wudu" nextHref={next ? `/wudu/${next.id}/` : undefined} />
    </>
  );
}
