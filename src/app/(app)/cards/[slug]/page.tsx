import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import type { LearningCard } from "@/content/schema";
import { CardReader } from "@/features/cards/CardReader";
import data from "@/generated/cards.json";

const cards = data as LearningCard[];
export const dynamicParams = false;

export function generateStaticParams() {
  return cards.length ? cards.map((c) => ({ slug: c.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: cards.find((c) => c.slug === slug)?.title ?? "حكايات ودروس" };
}

export default async function CardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = cards.find((c) => c.slug === slug);
  if (!card) notFound();
  return (
    <>
      <PageHeader title="" back={{ href: "/cards/", label: "حكايات ودروس" }} />
      <CardReader card={card} />
    </>
  );
}
