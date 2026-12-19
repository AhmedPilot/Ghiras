"use client";
import { ArrowLeft, CheckCircle2, Circle, Heart, PlayCircle } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/illustrations/Avatar";
import { CategoryArt, type CategoryKey } from "@/components/illustrations/CategoryArt";
import { GrowthStage } from "@/components/illustrations/GrowthStage";
import { MascotBubble } from "@/components/ui/MascotBubble";
import { Num, Panel, ProgressBar } from "@/components/ui/misc";
import { levelForPoints, levelProgress, nextLevel } from "@/config/garden";
import { challengeTemplates } from "@/content";
import { useT } from "@/i18n";
import { dailyChallenges, hashString } from "@/lib/challenges";
import { todayKey } from "@/lib/dates";
import { ContinueAdventure } from "@/features/adventures/ui/AdventureCards";
import { useActiveProfile, useApp } from "@/store/app";

const DESTINATIONS: { key: CategoryKey; href: string; color: string }[] = [
  { key: "prayer", href: "/prayer/", color: "#DDF6E8" },
  { key: "quran", href: "/quran/", color: "#FFF1CC" },
  { key: "stories", href: "/stories/", color: "#EDE7FF" },
  { key: "akhlaq", href: "/akhlaq/", color: "#FFE6D8" },
  { key: "adhkar", href: "/adhkar/", color: "#E5F5FF" },
  { key: "games", href: "/games/", color: "#FFF1CC" },
  { key: "garden", href: "/garden/", color: "#DDF6E8" },
  { key: "family", href: "/family/", color: "#FFE6D8" },
];

export const DAILY_ACTIVITY_GOAL = 3;

export function Dashboard() {
  const t = useT();
  const profile = useActiveProfile();
  const ready = useApp((s) => s.ready);
  const name = profile?.nickname ?? t.profiles.guest;
  const points = profile?.points ?? 0;
  const level = levelForPoints(points);
  const nxt = nextLevel(points);
  const today = todayKey();
  const todayCount = profile?.daily[today]?.count ?? 0;
  const challenges = dailyChallenges(challengeTemplates, profile?.ageGroup ?? "buds", profile?.id ?? "guest");
  const mascotLine = t.home.mascot[hashString(today) % t.home.mascot.length];
  const recentGames = profile?.recent.filter((r) => r.key.startsWith("game:")).slice(0, 3) ?? [];
  const continueItem = profile?.recent.find((r) => !r.key.startsWith("game:")) ?? profile?.recent[0];
  const goalReached = todayCount >= DAILY_ACTIVITY_GOAL;

  if (!ready) return <div className="h-64 animate-pulse rounded-[2rem] bg-white/60" aria-label={t.app.loading} />;

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-bl from-mint to-sky-soft p-5 sm:p-8" aria-labelledby="greet">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={profile?.avatar ?? "sun"} className="h-20 w-20 shrink-0 drop-shadow sm:h-24 sm:w-24" />
          <div className="flex-1">
            <h1 id="greet" className="text-2xl text-leaf-deep sm:text-3xl" data-testid="greeting">
              {t.home.greeting(name)}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-white px-3 py-1 font-bold text-leaf-deep">
                {t.home.level}: {level.name}
              </span>
              <span className="rounded-full bg-sun px-3 py-1 font-extrabold" data-testid="points">
                <Num value={points} /> {t.app.points}
              </span>
            </div>
          </div>
          <div className="w-full sm:w-64">
            <p className="mb-1 text-sm font-bold text-ink-soft">{t.home.dailyProgress}</p>
            <ProgressBar value={todayCount / DAILY_ACTIVITY_GOAL} label={t.home.dailyProgress} />
            <p className="mt-1 text-sm font-bold">{t.home.activitiesToday(todayCount)}</p>
          </div>
        </div>
        <MascotBubble mood={goalReached ? "celebrating" : "happy"} className="mt-4">
          {goalReached ? t.home.goalReached : mascotLine}
        </MascotBubble>
      </section>

      {/* Continue + mini garden */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel>
          <h2 className="text-xl text-leaf-deep">{t.home.continue}</h2>
          <ContinueAdventure />
          {continueItem ? (
            <Link href={continueItem.href} className="mt-3 flex min-h-16 items-center gap-3 rounded-3xl bg-mint p-4 font-bold hover:bg-[#cdf0dc]">
              <PlayCircle className="h-10 w-10 shrink-0 text-leaf" aria-hidden />
              <span className="flex-1 text-lg">{continueItem.title}</span>
              <ArrowLeft className="h-6 w-6" aria-hidden />
            </Link>
          ) : (
            <p className="mt-3 text-ink-soft">{t.home.nothingYet}</p>
          )}
          <h2 className="mt-6 text-xl text-leaf-deep">{t.home.recommended}</h2>
          <ul className="mt-3 space-y-2">
            {challenges.scored.map((c) => {
              const done = Boolean(profile?.challengeLog[today]?.includes(c.id));
              return (
                <li key={c.id}>
                  <Link href={c.href} className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-leaf/15 bg-white px-4 py-2 hover:border-leaf">
                    {done ? <CheckCircle2 className="h-7 w-7 text-leaf" aria-label="مكتمل" /> : <Circle className="h-7 w-7 text-leaf/40" aria-hidden />}
                    <span className="flex-1 font-bold">{c.title}</span>
                    <ArrowLeft className="h-5 w-5 text-ink-soft" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/challenges/" className="mt-3 inline-flex min-h-12 items-center gap-1 font-bold text-leaf-deep underline-offset-4 hover:underline">
            {t.categories.challenges}
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </Link>
        </Panel>

        <Link href="/garden/" className="group flex flex-col items-center rounded-[var(--radius-blob)] bg-gradient-to-b from-sky-soft to-mint p-5 text-center shadow-[var(--shadow-soft)]">
          <h2 className="text-xl text-leaf-deep">{t.home.miniGarden}</h2>
          <GrowthStage level={level.level} className="h-44 w-44 transition group-hover:scale-105" label={level.name} />
          <p className="font-extrabold text-leaf-deep">{level.name}</p>
          <ProgressBar value={levelProgress(points)} label={t.garden.title} className="mt-2" />
          <p className="mt-1 text-sm text-ink-soft">{nxt ? t.garden.toNext(nxt.minPoints - points, nxt.name) : t.garden.maxLevel}</p>
        </Link>
      </div>

      {/* Destinations */}
      <section aria-labelledby="dest">
        <h2 id="dest" className="mb-4 text-2xl text-leaf-deep">
          {t.home.destinations}
        </h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {DESTINATIONS.map((d, i) => (
            <li key={d.key}>
              <Link
                href={d.href}
                className="group flex h-full flex-col items-center justify-center gap-1 rounded-[2rem] p-4 text-center shadow-[var(--shadow-soft)] transition hover:-translate-y-1"
                style={{ background: d.color, rotate: `${(i % 2 ? 1 : -1) * 0.8}deg` }}
                data-testid={`dest-${d.key}`}
              >
                <CategoryArt name={d.key} blob={false} className="h-20 w-20 transition group-hover:scale-110 sm:h-24 sm:w-24" />
                <span className="text-lg font-extrabold text-leaf-deep">{t.categories[d.key as keyof typeof t.categories]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 md:grid-cols-3">
        <Panel>
          <h2 className="text-xl text-leaf-deep">{t.home.challenge}</h2>
          {challenges.offline.map((c) => (
            <div key={c.id} className="mt-3 rounded-2xl bg-[#FFF1E8] p-4">
              <p className="font-extrabold">{c.title}</p>
              <p className="text-sm text-ink-soft">{c.description}</p>
            </div>
          ))}
        </Panel>
        <Panel>
          <h2 className="text-xl text-leaf-deep">{t.home.recentGames}</h2>
          {recentGames.length ? (
            <ul className="mt-3 space-y-2">
              {recentGames.map((g) => (
                <li key={g.key}>
                  <Link href={g.href} className="flex min-h-12 items-center gap-2 rounded-2xl bg-cream px-3 font-bold hover:bg-mint">
                    <PlayCircle className="h-5 w-5 text-leaf" aria-hidden />
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-ink-soft">
              <Link href="/games/" className="font-bold text-leaf-deep underline">
                {t.categories.games}
              </Link>
            </p>
          )}
        </Panel>
        <Panel>
          <h2 className="text-xl text-leaf-deep">{t.home.favorites}</h2>
          {profile?.favorites.length ? (
            <ul className="mt-3 space-y-2">
              {profile.favorites.slice(0, 4).map((f) => (
                <li key={f.key}>
                  <Link href={f.href} className="flex min-h-12 items-center gap-2 rounded-2xl bg-cream px-3 font-bold hover:bg-mint">
                    <Heart className="h-5 w-5 fill-peach stroke-peach" aria-hidden />
                    {f.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-ink-soft">اضغط على القلب في أي درس لحفظه هنا.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
