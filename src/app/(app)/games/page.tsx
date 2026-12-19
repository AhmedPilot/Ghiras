import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import type { AdventuresContent } from "@/content/schema";
import { ADVENTURE_IDS, type AdventureId } from "@/features/adventures/config";
import { AdventureCards } from "@/features/adventures/ui/AdventureCards";
import { GAMES } from "@/features/games/registry";
import adventuresJson from "@/generated/adventures.json";

export const metadata: Metadata = { title: "مدينة الألعاب" };

export default function GamesPage() {
  const all = adventuresJson as unknown as AdventuresContent;
  const available = Object.fromEntries(
    ADVENTURE_IDS.map((id) => [id, Boolean(all[id])]),
  ) as Record<AdventureId, boolean>;
  return (
    <>
      <PageHeader
        title="مدينة الألعاب"
        sub="ألعاب حركة ومغامرة، وعشر ألعاب أسئلة تختار منها ما تحب"
        art="games"
      />
      <section aria-labelledby="adv-title" className="mb-8">
        <h2 id="adv-title" className="mb-4 text-2xl text-leaf-deep">
          ألعاب المغامرة
        </h2>
        <AdventureCards available={available} />
      </section>
      <h2 className="mb-4 text-2xl text-leaf-deep">ألعاب الأسئلة</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((g, i) => (
          <li key={g.slug}>
            <Link
              href={`/games/${g.slug}/`}
              className="group flex h-full items-center gap-4 rounded-[2rem] bg-white p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-1"
              data-testid={`game-${g.slug}`}
            >
              <span
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[1.5rem] shadow-inner transition group-hover:rotate-3"
                style={{ background: g.color, rotate: `${i % 2 ? 3 : -3}deg` }}
              >
                <g.Icon className="h-10 w-10 text-white" aria-hidden />
              </span>
              <span>
                <span className="block text-xl font-extrabold text-leaf-deep">
                  {g.title}
                </span>
                <span className="block text-sm text-ink-soft">{g.short}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
