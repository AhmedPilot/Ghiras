import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import {
  CategoryArt,
  type CategoryKey,
} from "@/components/illustrations/CategoryArt";

export function PageHeader({
  title,
  sub,
  art,
  back,
  actions,
}: {
  title: string;
  sub?: string;
  art?: CategoryKey;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6">
      {back ? (
        <Link
          href={back.href}
          className="no-print mb-2 inline-flex min-h-12 items-center gap-1 rounded-full pe-4 font-bold text-leaf-deep hover:bg-mint"
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
          {back.label}
        </Link>
      ) : null}
      {title ? (
        <div className="flex items-center gap-4">
          {art ? (
            <CategoryArt
              name={art}
              className="h-16 w-16 shrink-0 sm:h-20 sm:w-20"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl text-leaf-deep sm:text-4xl">{title}</h1>
            {sub ? <p className="mt-1 text-lg text-ink-soft">{sub}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
    </div>
  );
}
