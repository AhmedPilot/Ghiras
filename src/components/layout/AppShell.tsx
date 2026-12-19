"use client";
import { Settings as SettingsIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Avatar } from "@/components/illustrations/Avatar";
import { CategoryArt, type CategoryKey } from "@/components/illustrations/CategoryArt";
import { LogoMark } from "@/components/illustrations/Logo";
import { PointsPill, PreviewBanner } from "@/components/ui/misc";
import { useT } from "@/i18n";
import { useActiveProfile, useApp } from "@/store/app";
import { GuestPrompt } from "./GuestPrompt";

type NavItem = { href: string; label: string; art: CategoryKey; match: string[] };

export function AppShell({ children }: { children: ReactNode }) {
  const t = useT();
  const pathname = usePathname() ?? "/";
  const profile = useActiveProfile();
  const ready = useApp((s) => s.ready);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const showPrompt = ready && !profile && !promptDismissed;
  const addActiveSeconds = useApp((s) => s.addActiveSeconds);

  // Estimated active learning time: counts 30s ticks only while the tab is visible.
  useEffect(() => {
    if (!profile) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void addActiveSeconds(30);
    }, 30_000);
    return () => window.clearInterval(id);
  }, [profile, addActiveSeconds]);

  const bottom: NavItem[] = [
    { href: "/home/", label: t.nav.home, art: "home", match: ["/home"] },
    { href: "/learn/", label: t.nav.learn, art: "learn", match: ["/learn", "/prayer", "/wudu", "/quran", "/stories", "/akhlaq", "/adhkar"] },
    { href: "/games/", label: t.nav.play, art: "games", match: ["/games", "/family"] },
    { href: "/garden/", label: t.nav.garden, art: "garden", match: ["/garden"] },
    { href: "/profiles/", label: t.nav.account, art: "profile", match: ["/profiles", "/achievements", "/favorites", "/settings", "/challenges"] },
  ];
  const side: NavItem[] = [
    bottom[0],
    { href: "/prayer/", label: t.categories.prayer, art: "prayer", match: ["/prayer", "/wudu"] },
    { href: "/quran/", label: t.categories.quran, art: "quran", match: ["/quran"] },
    { href: "/stories/", label: t.categories.stories, art: "stories", match: ["/stories"] },
    { href: "/akhlaq/", label: t.categories.akhlaq, art: "akhlaq", match: ["/akhlaq"] },
    { href: "/adhkar/", label: t.categories.adhkar, art: "adhkar", match: ["/adhkar"] },
    { href: "/games/", label: t.categories.games, art: "games", match: ["/games"] },
    { href: "/garden/", label: t.categories.garden, art: "garden", match: ["/garden"] },
    { href: "/family/", label: t.categories.family, art: "family", match: ["/family"] },
    { href: "/challenges/", label: t.categories.challenges, art: "challenges", match: ["/challenges"] },
    { href: "/achievements/", label: t.categories.achievements, art: "achievements", match: ["/achievements"] },
  ];
  const isActive = (n: NavItem) => n.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));

  return (
    <div className="min-h-dvh pb-24 md:pb-0">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        {t.app.skip}
      </a>
      <PreviewBanner />
      <header className="no-print sticky top-0 z-30 border-b border-leaf/10 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2 sm:px-4">
          <Link href="/home/" className="flex items-center gap-2 rounded-2xl" aria-label={`${t.app.name} — ${t.nav.home}`}>
            <LogoMark className="h-10 w-10" />
            <span className="hidden font-[family-name:var(--font-kufi)] text-xl font-extrabold text-leaf-deep sm:inline">{t.app.name}</span>
          </Link>
          <div className="flex items-center gap-2">
            {profile ? <PointsPill points={profile.points} /> : null}
            <Link
              href="/profiles/"
              className="flex min-h-12 items-center gap-2 rounded-full bg-white py-1 pe-3 ps-1 shadow-[var(--shadow-soft)]"
              aria-label={profile ? `${t.profiles.switch}: ${profile.nickname}` : t.profiles.title}
            >
              <Avatar name={profile?.avatar ?? "tulip"} className="h-10 w-10" />
              <span className="max-w-24 truncate font-bold">{profile ? profile.nickname : ready ? t.profiles.guest : "…"}</span>
            </Link>
            <Link href="/settings/" className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-[var(--shadow-soft)]" aria-label={t.settings.title}>
              <SettingsIcon className="h-6 w-6 text-leaf-deep" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-3 sm:px-4">
        <nav aria-label={t.nav.mainNav} className="no-print sticky top-20 hidden h-[calc(100dvh-6rem)] w-56 shrink-0 overflow-y-auto py-4 md:block">
          <ul className="space-y-1">
            {side.map((n) => (
              <li key={n.href + n.label}>
                <Link
                  href={n.href}
                  aria-current={isActive(n) ? "page" : undefined}
                  className={`flex min-h-12 items-center gap-3 rounded-2xl px-2 font-bold transition ${isActive(n) ? "bg-mint text-leaf-deep" : "text-ink-soft hover:bg-white"}`}
                >
                  <CategoryArt name={n.art} className="h-10 w-10 shrink-0" />
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <main id="main" className="min-w-0 flex-1 py-4 sm:py-6">
          {children}
          {/* Space at the end of the page so the floating prompt never hides content (no layout shift above). */}
          {showPrompt ? <div aria-hidden className="h-52 sm:h-36" /> : null}
        </main>
        {showPrompt ? <GuestPrompt onDismiss={() => setPromptDismissed(true)} /> : null}
      </div>

      <nav aria-label={t.nav.bottomNav} className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-leaf/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="grid grid-cols-5">
          {bottom.map((n) => {
            const active = isActive(n);
            return (
              <li key={n.href}>
                <Link href={n.href} aria-current={active ? "page" : undefined} className="flex min-h-16 flex-col items-center justify-center gap-0.5 py-1">
                  <span className={`rounded-2xl p-0.5 transition ${active ? "scale-110 bg-mint" : ""}`}>
                    <CategoryArt name={n.art} className="h-9 w-9" blob={!active} />
                  </span>
                  <span className={`text-xs font-bold ${active ? "text-leaf-deep" : "text-ink-soft"}`}>{n.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
