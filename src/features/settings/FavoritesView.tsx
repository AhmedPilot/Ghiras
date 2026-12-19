"use client";
import { Heart } from "lucide-react";
import Link from "next/link";
import { Nabta } from "@/components/illustrations/Nabta";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/misc";
import { useActiveProfile, useApp } from "@/store/app";

export function FavoritesView() {
  const profile = useActiveProfile();
  const toggle = useApp((s) => s.toggleFavorite);
  const favs = profile?.favorites ?? [];
  return (
    <>
      <PageHeader title="المفضلة" sub="الدروس والقصص والأذكار التي حفظتها" art="favorites" />
      {favs.length === 0 ? (
        <EmptyState title="لا توجد عناصر مفضلة بعد" art={<Nabta mood="thinking" className="h-24 w-24" />}>
          <p className="text-ink-soft">اضغط على زر القلب في أي درس أو قصة أو سورة لتجدها هنا.</p>
        </EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2" data-testid="favorites-list">
          {favs.map((f) => (
            <li key={f.key} className="flex items-center gap-2 rounded-3xl bg-white p-2 shadow-[var(--shadow-soft)]">
              <Link href={f.href} className="flex min-h-14 flex-1 items-center px-3 text-lg font-bold">
                {f.title}
              </Link>
              <button type="button" onClick={() => toggle(f)} aria-label={`أزل ${f.title} من المفضلة`} className="inline-flex h-12 w-12 items-center justify-center rounded-full hover:bg-mint">
                <Heart className="h-6 w-6 fill-peach stroke-peach" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
