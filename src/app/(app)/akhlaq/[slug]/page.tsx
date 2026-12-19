import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import type { Scenario } from "@/content/schema";
import { ScenarioPlayer } from "@/features/akhlaq/ScenarioPlayer";
import data from "@/generated/akhlaq.json";

const scenarios = data as Scenario[];
export const dynamicParams = false;

export function generateStaticParams() {
  return scenarios.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: scenarios.find((s) => s.slug === slug)?.title ?? "ماذا تفعل لو؟" };
}

export default async function ScenarioPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = scenarios.findIndex((s) => s.slug === slug);
  if (i < 0) notFound();
  return (
    <>
      <PageHeader title="" back={{ href: "/akhlaq/", label: "ماذا تفعل لو؟" }} />
      <ScenarioPlayer scenario={scenarios[i]} nextSlug={scenarios[i + 1]?.slug} />
    </>
  );
}
