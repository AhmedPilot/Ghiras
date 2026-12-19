import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import type { AdventuresContent } from "@/content/schema";
import {
  ADVENTURE_IDS,
  adventureById,
  type AdventureId,
} from "@/features/adventures/config";
import { AdventurePlayer } from "@/features/adventures/ui/AdventurePlayer";
import adventuresJson from "@/generated/adventures.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return ADVENTURE_IDS.map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return { title: adventureById(id)?.title ?? "مدينة الألعاب" };
}

export default async function AdventurePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const meta = adventureById(id);
  if (!meta) notFound();
  const all = adventuresJson as unknown as AdventuresContent;
  // Only this game's reviewed content goes into the page.
  const content = Object.fromEntries(
    ADVENTURE_IDS.map((k) => [k, k === id ? (all[k] ?? null) : null]),
  ) as AdventuresContent;
  return (
    <>
      <PageHeader title="" back={{ href: "/games/", label: "مدينة الألعاب" }} />
      <AdventurePlayer gameId={id as AdventureId} content={content} />
    </>
  );
}
