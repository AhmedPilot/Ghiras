import { BookOpen, CloudOff, HeartHandshake, Lock, Shield, Sparkles, Timer, Users } from "lucide-react";
import Link from "next/link";
import { CategoryArt, type CategoryKey } from "@/components/illustrations/CategoryArt";
import { GrowthStage } from "@/components/illustrations/GrowthStage";
import { Landscape } from "@/components/illustrations/Landscape";
import { Nabta } from "@/components/illustrations/Nabta";
import { LinkButton } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/misc";
import { GARDEN_LEVELS } from "@/config/garden";
import { GAMES } from "@/features/games/registry";
import { t } from "@/i18n";
import { AGE_GROUPS } from "@/content/schema";

const LEARN: { key: CategoryKey; href: string }[] = [
  { key: "quran", href: "/quran/" },
  { key: "prayer", href: "/prayer/" },
  { key: "stories", href: "/stories/" },
  { key: "akhlaq", href: "/akhlaq/" },
  { key: "adhkar", href: "/adhkar/" },
  { key: "games", href: "/games/" },
  { key: "garden", href: "/garden/" },
  { key: "family", href: "/family/" },
];

export default function LandingPage() {
  const featured = GAMES.slice(0, 4);
  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden" aria-labelledby="hero-title">
        <Landscape className="absolute inset-0 -z-10 h-full w-full" />
        <div className="mx-auto grid min-h-[min(88dvh,760px)] max-w-6xl items-center gap-6 px-4 pb-40 pt-10 md:grid-cols-[1.2fr_1fr] md:pb-48">
          <div className="text-center md:text-start">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-sm font-bold text-leaf-deep shadow-sm">
              <Sparkles className="h-4 w-4 text-[#d9a93a]" aria-hidden />
              {t.landing.freeBadge}
            </p>
            <h1 id="hero-title" className="text-4xl leading-[1.3] text-leaf-deep drop-shadow-[0_2px_0_rgba(255,255,255,0.8)] sm:text-5xl lg:text-6xl">
              {t.landing.heroTitle}
            </h1>
            <p className="mx-auto mt-5 max-w-xl rounded-3xl bg-white/70 p-3 text-lg leading-8 text-ink sm:text-xl md:mx-0">{t.landing.heroText}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start">
              <LinkButton href="/onboarding/" size="lg">
                {t.landing.ctaPrimary}
              </LinkButton>
              <LinkButton href="/games/" variant="secondary" size="lg">
                {t.landing.ctaSecondary}
              </LinkButton>
            </div>
          </div>
          <div className="relative mx-auto mt-10 w-48 sm:w-72 md:mt-0 md:w-80">
            <div className="absolute -top-6 start-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-3xl bg-white px-4 py-2 text-center font-bold text-leaf-deep shadow-[var(--shadow-soft)] rtl:translate-x-1/2">
              السلام عليكم! أنا نبتة
            </div>
            <Nabta mood="welcoming" className="w-full animate-bob drop-shadow-xl" title="نبتة، رفيقة التعلم في غراس" />
          </div>
        </div>
      </section>

      {/* WHAT CHILDREN LEARN */}
      <section id="learn" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16" aria-labelledby="learn-title">
        <SectionTitle id="learn-title" title={t.landing.learnTitle} sub={t.landing.learnSub} />
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {LEARN.map((c, i) => (
            <li key={c.key}>
              <Link
                href={c.href}
                className="group flex h-full flex-col items-center gap-2 rounded-[2rem] bg-white p-5 text-center shadow-[var(--shadow-soft)] transition hover:-translate-y-1"
                style={{ rotate: `${(i % 2 ? 1 : -1) * 0.6}deg` }}
              >
                <CategoryArt name={c.key} className="h-20 w-20 transition group-hover:scale-110 sm:h-24 sm:w-24" />
                <span className="text-lg font-extrabold text-leaf-deep">{t.categories[c.key as keyof typeof t.categories]}</span>
                <span className="text-sm text-ink-soft">{t.categoryDescriptions[c.key as keyof typeof t.categoryDescriptions]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* JOURNEY */}
      <section className="bg-sky-soft py-16" aria-labelledby="journey-title">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle id="journey-title" title={t.landing.journeyTitle} sub={t.landing.journeySub} />
          <ol className="relative grid gap-6 md:grid-cols-4">
            <svg className="absolute inset-x-8 top-10 hidden h-6 w-[calc(100%-4rem)] md:block" viewBox="0 0 800 24" preserveAspectRatio="none" aria-hidden>
              <path d="M0 12 C 100 0, 200 24, 300 12 S 500 0, 600 12 S 760 24, 800 12" stroke="#26966B" strokeWidth="3" strokeDasharray="8 10" fill="none" />
            </svg>
            {t.landing.journey.map((s, i) => (
              <li key={s.title} className="relative flex flex-col items-center text-center">
                <span className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-white text-3xl font-extrabold text-leaf shadow-[var(--shadow-soft)]">
                  <GrowthStage level={[1, 2, 4, 7][i]} className="h-16 w-16" />
                </span>
                <h3 className="mt-3 text-xl text-leaf-deep">
                  {i + 1}. {s.title}
                </h3>
                <p className="mt-1 text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* GAMES */}
      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="games-title">
        <SectionTitle id="games-title" title={t.landing.gamesTitle} sub={t.landing.gamesSub} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((g) => (
            <li key={g.slug}>
              <Link href={`/games/${g.slug}/`} className="flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-[var(--shadow-soft)] transition hover:-translate-y-1">
                <div className="flex h-32 items-center justify-center" style={{ background: g.color }}>
                  <g.Icon className="h-16 w-16 text-white drop-shadow" aria-hidden />
                </div>
                <div className="p-4">
                  <h3 className="text-xl text-leaf-deep">{g.title}</h3>
                  <p className="mt-1 text-ink-soft">{g.short}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <LinkButton href="/games/" variant="secondary">
            {t.landing.ctaSecondary}
          </LinkButton>
        </div>
      </section>

      {/* GARDEN */}
      <section className="bg-mint py-16" aria-labelledby="garden-title">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle id="garden-title" title={t.landing.gardenTitle} sub={t.landing.gardenSub} />
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {GARDEN_LEVELS.map((l) => (
              <li key={l.key} className="flex flex-col items-center rounded-3xl bg-white/80 p-3 text-center">
                <GrowthStage level={l.level} className="h-24 w-24" />
                <span className="font-extrabold text-leaf-deep">{l.name}</span>
                <span className="text-sm text-ink-soft">{l.minPoints === 0 ? "البداية" : `${l.minPoints} نقطة`}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* AGES */}
      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="ages-title">
        <SectionTitle id="ages-title" title={t.landing.agesTitle} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AGE_GROUPS.map((a, i) => (
            <li key={a} className="rounded-[2rem] bg-white p-6 text-center shadow-[var(--shadow-soft)]">
              <GrowthStage level={[1, 3, 4, 6][i]} className="mx-auto h-24 w-24" />
              <h3 className="text-2xl text-leaf-deep">{t.ages[a].name}</h3>
              <p className="font-bold text-peach">{t.ages[a].range}</p>
              <p className="mt-2 text-ink-soft">{t.ages[a].text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* PARENTS */}
      <section className="bg-sky-soft py-16" aria-labelledby="parents-title">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle id="parents-title" title={t.landing.parentsTitle} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.landing.parents.map((p, i) => {
              const Icon = [Lock, Timer, Users, CloudOff][i];
              return (
                <li key={p.title} className="rounded-[2rem] bg-white p-6 shadow-[var(--shadow-soft)]">
                  <Icon className="h-10 w-10 text-leaf" aria-hidden />
                  <h3 className="mt-3 text-xl text-leaf-deep">{p.title}</h3>
                  <p className="mt-1 text-ink-soft">{p.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* PRIVACY */}
      <section className="mx-auto max-w-6xl px-4 py-16" aria-labelledby="privacy-title">
        <div className="grid items-center gap-8 rounded-[2.5rem] bg-leaf-deep p-8 text-white md:grid-cols-[auto_1fr] md:p-12">
          <Shield className="mx-auto h-24 w-24 text-sun" aria-hidden />
          <div>
            <h2 id="privacy-title" className="text-3xl text-white">
              {t.landing.privacyTitle}
            </h2>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {t.landing.privacyPoints.map((p) => (
                <li key={p} className="flex items-center gap-2 text-lg">
                  <HeartHandshake className="h-5 w-5 shrink-0 text-sun" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
            <Link href="/privacy/" className="mt-4 inline-flex min-h-12 items-center font-bold text-sun underline underline-offset-4">
              اقرأ سياسة الخصوصية
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 pb-16" aria-labelledby="faq-title">
        <SectionTitle id="faq-title" title={t.landing.faqTitle} />
        <div className="space-y-3">
          {t.landing.faq.map((f) => (
            <details key={f.q} className="group rounded-3xl bg-white p-5 shadow-[var(--shadow-soft)]">
              <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-lg font-extrabold text-leaf-deep">
                {f.q}
                <BookOpen className="h-5 w-5 shrink-0 transition group-open:rotate-12" aria-hidden />
              </summary>
              <p className="mt-3 leading-8 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-6xl px-4" aria-labelledby="final-title">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-sun p-8 text-center md:p-12">
          <Nabta mood="celebrating" className="mx-auto h-32 w-32" />
          <h2 id="final-title" className="text-3xl text-ink sm:text-4xl">
            {t.landing.finalTitle}
          </h2>
          <p className="mt-2 text-lg">{t.landing.finalText}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <LinkButton href="/onboarding/" size="lg">
              {t.landing.ctaPrimary}
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
