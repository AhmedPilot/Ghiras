"use client";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/illustrations/Logo";
import { LinkButton } from "@/components/ui/Button";
import { useT } from "@/i18n";

/** Public site header (landing, about, privacy, sources). */
export function SiteHeader() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const links = [
    { href: "/", label: t.nav.home },
    { href: "/#learn", label: t.nav.whatWeLearn },
    { href: "/games/", label: t.nav.games },
    { href: "/parents/", label: t.nav.parents },
    { href: "/about/", label: t.nav.about },
  ];
  return (
    <header className="sticky top-0 z-40 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" aria-label={`${t.app.name} — ${t.nav.home}`} className="rounded-2xl">
          <Logo />
        </Link>
        <nav aria-label={t.nav.mainNav} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-12 items-center rounded-full px-4 font-bold text-ink-soft hover:bg-mint hover:text-leaf-deep">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <LinkButton href="/onboarding/" size="sm" className="hidden sm:inline-flex">
            {t.nav.startNow}
          </LinkButton>
          <button
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-[var(--shadow-soft)] lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={t.nav.menu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-menu" aria-label={t.nav.mainNav} className="border-t border-leaf/10 bg-cream px-4 pb-4 lg:hidden">
          <ul className="flex flex-col gap-1 pt-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-2xl px-4 text-lg font-bold hover:bg-mint">
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <LinkButton href="/onboarding/" className="w-full">
                {t.nav.startNow}
              </LinkButton>
            </li>
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
