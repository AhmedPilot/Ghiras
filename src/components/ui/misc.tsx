"use client";
import { Heart, ShieldCheck, Star } from "lucide-react";
import type { ReactNode } from "react";
import { isPreview } from "@/content";
import { useT } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { useApp } from "@/store/app";

export function ProgressBar({ value, label, className = "", color = "bg-leaf" }: { value: number; label: string; className?: string; color?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className={`h-4 w-full overflow-hidden rounded-full bg-mint ${className}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <div className={`h-full rounded-full ${color} transition-[width] duration-700`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Num({ value }: { value: number }) {
  const numerals = useApp((s) => s.settings.numerals);
  return <>{formatNumber(value, numerals)}</>;
}

export function PointsPill({ points, className = "" }: { points: number; className?: string }) {
  const t = useT();
  return (
    <span data-testid="header-points" className={`inline-flex min-h-10 items-center gap-1.5 rounded-full bg-sun/90 px-3 font-[family-name:var(--font-display)] font-extrabold text-ink ${className}`}>
      <Star className="h-5 w-5 fill-white stroke-ink" aria-hidden />
      <Num value={points} />
      <span className="sr-only">{t.app.points}</span>
    </span>
  );
}

/** Shown on religious content that has not yet been verified by a human scholar (preview builds only). */
export function ReviewBadge({ status, className = "" }: { status?: string; className?: string }) {
  const t = useT();
  if (!isPreview || status === "verified") return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-lilac/15 px-2.5 py-0.5 text-xs font-bold text-[#5b3fb8] ${className}`}>
      <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
      {t.app.pendingReview}
    </span>
  );
}

export function SourceNote({ children, label }: { children: ReactNode; label?: string }) {
  const t = useT();
  return (
    <p className="mt-2 text-sm text-ink-soft">
      <span className="font-bold">{label ?? t.app.reference}: </span>
      {children}
    </p>
  );
}

export function FavoriteButton({ itemKey, title, href, className = "" }: { itemKey: string; title: string; href: string; className?: string }) {
  const t = useT();
  const fav = useApp((s) => s.profiles.find((p) => p.id === s.settings.activeProfileId)?.favorites.some((f) => f.key === itemKey) ?? false);
  const hasProfile = useApp((s) => Boolean(s.settings.activeProfileId));
  const toggle = useApp((s) => s.toggleFavorite);
  if (!hasProfile) return null;
  return (
    <button
      type="button"
      onClick={() => toggle({ key: itemKey, title, href })}
      aria-pressed={fav}
      aria-label={fav ? t.app.favoriteRemove : t.app.favoriteAdd}
      className={`inline-flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-[var(--shadow-soft)] transition hover:scale-105 ${className}`}
    >
      <Heart className={`h-6 w-6 ${fav ? "fill-peach stroke-peach" : "stroke-ink-soft"}`} aria-hidden />
    </button>
  );
}

export function SectionTitle({ title, sub, id }: { title: string; sub?: string; id?: string }) {
  return (
    <div className="mb-6 text-center">
      <h2 id={id} className="text-3xl text-leaf-deep sm:text-4xl">
        {title}
      </h2>
      {sub ? <p className="mx-auto mt-2 max-w-2xl text-lg text-ink-soft">{sub}</p> : null}
    </div>
  );
}

export function Panel({ children, className = "", as: As = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" | "article" | "li" }) {
  return <As className={`rounded-[var(--radius-blob)] bg-white p-5 shadow-[var(--shadow-soft)] ${className}`}>{children}</As>;
}

export function PreviewBanner() {
  const t = useT();
  if (!isPreview) return null;
  return (
    <div className="no-print bg-lilac/15 px-4 py-1.5 text-center text-xs font-bold text-[#4c2fa3] sm:text-sm" role="note">
      {t.app.previewBanner}
    </div>
  );
}

export function Toggle({ checked, onChange, label, hint, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; id: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <label htmlFor={id} className="font-bold">
          {label}
        </label>
        {hint ? <p className="text-sm text-ink-soft">{hint}</p> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-9 w-16 shrink-0 rounded-full transition-colors ${checked ? "bg-leaf" : "bg-[#c9d6d2]"}`}
      >
        <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${checked ? "start-8" : "start-1"}`} />
      </button>
    </div>
  );
}

export function EmptyState({ title, children, art }: { title: string; children?: ReactNode; art?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-blob)] border-2 border-dashed border-leaf/25 bg-white/60 p-8 text-center">
      {art}
      <p className="text-lg font-bold text-leaf-deep">{title}</p>
      {children}
    </div>
  );
}
