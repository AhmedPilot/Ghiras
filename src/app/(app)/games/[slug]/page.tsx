import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import type { Question } from "@/content/schema";
import { GamePlayer } from "@/features/games/GamePlayer";
import { GAMES, gameBySlug } from "@/features/games/registry";
import type { GamesData } from "@/features/games/types";
import gamesJson from "@/generated/games.json";
import questionsJson from "@/generated/questions.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: gameBySlug(slug)?.title ?? "مدينة الألعاب" };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!gameBySlug(slug)) notFound();
  return (
    <>
      <PageHeader title="" back={{ href: "/games/", label: "مدينة الألعاب" }} />
      <GamePlayer slug={slug} games={gamesJson as GamesData} questions={questionsJson as Question[]} />
    </>
  );
}
