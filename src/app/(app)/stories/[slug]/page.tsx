import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import type { Story } from "@/content/schema";
import { StoryReader } from "@/features/stories/StoryReader";
import data from "@/generated/stories.json";

const stories = data as Story[];
export const dynamicParams = false;

export function generateStaticParams() {
  return stories.length ? stories.map((s) => ({ slug: s.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: stories.find((s) => s.slug === slug)?.title ?? "قصص الأنبياء" };
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = stories.find((s) => s.slug === slug);
  if (!story) notFound();
  return (
    <>
      <PageHeader title="" back={{ href: "/stories/", label: "قصص الأنبياء" }} />
      <StoryReader story={story} />
    </>
  );
}
