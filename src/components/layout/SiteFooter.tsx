import Link from "next/link";
import { Logo } from "@/components/illustrations/Logo";
import { t } from "@/i18n";

export function SiteFooter() {
  const cols = [
    { title: "تعلّم", links: [["/prayer/", t.categories.prayer], ["/quran/", t.categories.quran], ["/stories/", t.categories.stories], ["/akhlaq/", t.categories.akhlaq], ["/adhkar/", t.categories.adhkar]] },
    { title: "العب", links: [["/games/", t.categories.games], ["/garden/", t.categories.garden], ["/family/", t.categories.family], ["/challenges/", t.categories.challenges]] },
    { title: "غراس", links: [["/about/", "عن غراس"], ["/sources/", "المصادر والمراجع"], ["/privacy/", "سياسة الخصوصية"], ["/parents/", t.categories.parents], ["/settings/", "الإعدادات"]] },
  ] as const;
  return (
    <footer className="no-print mt-16 bg-leaf-deep text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <div className="inline-flex rounded-3xl bg-cream px-3 py-2">
            <Logo withSlogan />
          </div>
          <p className="mt-4 text-sm leading-7 text-mint">{t.app.slogan2}</p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="mb-3 text-lg text-sun">{c.title}</h2>
            <ul className="space-y-1">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-10 items-center text-mint hover:text-white hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-4xl px-4 py-6 text-center leading-8 text-mint">{t.app.charity}</p>
      </div>
    </footer>
  );
}
