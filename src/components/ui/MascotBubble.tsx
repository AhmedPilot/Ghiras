import { Nabta, type NabtaMood } from "@/components/illustrations/Nabta";
import type { ReactNode } from "react";

export function MascotBubble({ mood = "happy", children, className = "" }: { mood?: NabtaMood; children: ReactNode; className?: string }) {
  return (
    <div className={`flex items-end gap-3 ${className}`}>
      <Nabta mood={mood} className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" title="نبتة" />
      <div className="relative mb-4 rounded-3xl rounded-es-md bg-white px-4 py-3 text-base font-bold text-leaf-deep shadow-[var(--shadow-soft)] sm:text-lg">{children}</div>
    </div>
  );
}
