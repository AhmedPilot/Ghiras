import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import type { Story } from "@/content/schema";
import { StoryList } from "@/features/stories/StoryList";
import data from "@/generated/stories.json";

export const metadata: Metadata = { title: "قصص الأنبياء" };

export default function StoriesPage() {
  return (
    <>
      <PageHeader title="قصص الأنبياء" sub="قصص مصوّرة من القرآن الكريم والسيرة" art="stories" />
      <StoryList stories={data as Story[]} />
    </>
  );
}
