import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { GAMES } from "@/features/games/registry";

export const metadata: Metadata = { title: "مدينة الألعاب" };

export default function GamesPage() {
  return (
    <>
      <PageHeader title="مدينة الألعاب" sub="عشر ألعاب تعليمية تختار منها ما تحب" art="games" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((g, i) => (
          <li key={g.slug}>
            <Link href={`/games/${g.slug}/`} className="group flex h-full items-center gap-4 rounded-[2rem] bg-white p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-1" data-testid={`game-${g.slug}`}>
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[1.5rem] shadow-inner transition group-hover:rotate-3" style={{ background: g.color, rotate: `${i % 2 ? 3 : -3}deg` }}>
                <g.Icon className="h-10 w-10 text-white" aria-hidden />
              </span>
              <span>
                <span className="block text-xl font-extrabold text-leaf-deep">{g.title}</span>
                <span className="block text-sm text-ink-soft">{g.short}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
