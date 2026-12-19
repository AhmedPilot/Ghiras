import type { Metadata } from "next";
import Link from "next/link";
import { CategoryArt, type CategoryKey } from "@/components/illustrations/CategoryArt";
import { PageHeader } from "@/components/layout/PageHeader";
import { t } from "@/i18n";

export const metadata: Metadata = { title: "تعلّم" };

const MODULES: { key: CategoryKey; href: string; label?: string; desc?: string }[] = [
  { key: "prayer", href: "/prayer/" },
  { key: "wudu", href: "/wudu/" },
  { key: "quran", href: "/quran/" },
  { key: "stories", href: "/stories/" },
  { key: "stories", href: "/cards/", label: "حكايات ودروس", desc: "قصص قصيرة وأحاديث ودروس الصلاة" },
  { key: "akhlaq", href: "/akhlaq/" },
  { key: "adhkar", href: "/adhkar/" },
  { key: "challenges", href: "/challenges/" },
  { key: "favorites", href: "/favorites/" },
];

export default function LearnPage() {
  return (
    <>
      <PageHeader title="ماذا نتعلم اليوم؟" sub="اختر رحلتك" art="learn" />
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {MODULES.map((m) => (
          <li key={m.href}>
            <Link href={m.href} className="flex h-full flex-col items-center gap-2 rounded-[2rem] bg-white p-5 text-center shadow-[var(--shadow-soft)] transition hover:-translate-y-1">
              <CategoryArt name={m.key} className="h-24 w-24" />
              <span className="text-lg font-extrabold text-leaf-deep">{m.label ?? t.categories[m.key as keyof typeof t.categories]}</span>
              <span className="text-sm text-ink-soft">{m.desc ?? t.categoryDescriptions[m.key as keyof typeof t.categoryDescriptions] ?? ""}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
