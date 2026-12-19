import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import type { LearningCard } from "@/content/schema";
import { CardList } from "@/features/cards/CardList";
import data from "@/generated/cards.json";

export const metadata: Metadata = { title: "حكايات ودروس" };

export default function CardsPage() {
  return (
    <>
      <PageHeader title="حكايات ودروس" sub="قصص من القرآن والسيرة، ودروس الصلاة، وأحاديث نعيش بها" art="stories" />
      <CardList cards={data as LearningCard[]} />
    </>
  );
}
