import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import type { Lesson } from "@/content/schema";
import { LessonPlayer } from "@/features/lessons/LessonPlayer";
import data from "@/generated/prayer.json";

const lessons = data as Lesson[];
export const dynamicParams = false;

export function generateStaticParams() {
  return lessons.length ? lessons.map((l) => ({ lesson: l.id })) : [{ lesson: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const { lesson } = await params;
  return { title: lessons.find((l) => l.id === lesson)?.title ?? "صلاتي" };
}

export default async function Page({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson: id } = await params;
  const idx = lessons.findIndex((l) => l.id === id);
  if (idx < 0) notFound();
  const next = lessons[idx + 1];
  return (
    <>
      <PageHeader title="" back={{ href: "/prayer/", label: "صلاتي" }} />
      <LessonPlayer lesson={lessons[idx]} base="/prayer" nextHref={next ? `/prayer/${next.id}/` : undefined} />
    </>
  );
}
