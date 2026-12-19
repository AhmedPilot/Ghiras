import { Nabta } from "@/components/illustrations/Nabta";

/** Honest empty state for content that is withheld (awaiting review) or missing a verified dependency. */
export function Unavailable({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[2rem] bg-white p-8 text-center shadow-[var(--shadow-soft)]" data-testid="unavailable">
      <Nabta mood="reading" className="h-28 w-28" />
      <p className="text-xl font-extrabold text-leaf-deep">{title}</p>
      <div className="max-w-xl text-ink-soft">{children}</div>
    </div>
  );
}
