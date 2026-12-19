import type { SVGProps } from "react";

/** Ghiras emblem: a seedling inside a soft mihrab-like arch. Original artwork. */
export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="lg-arch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#DDF6E8" />
          <stop offset="1" stopColor="#B8EBCF" />
        </linearGradient>
        <linearGradient id="lg-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5CC58F" />
          <stop offset="1" stopColor="#145C46" />
        </linearGradient>
      </defs>
      <path d="M8 60 V30 C8 14 20 4 32 4 C44 4 56 14 56 30 V60 Z" fill="url(#lg-arch)" stroke="#145C46" strokeWidth="3" strokeLinejoin="round" />
      <path d="M32 54 C32 44 32 38 32 30" stroke="#145C46" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M32 34 C26 22 16 20 12 24 C16 34 26 37 32 34 Z" fill="url(#lg-leaf)" />
      <path d="M32 30 C37 16 48 13 53 17 C49 29 39 33 32 30 Z" fill="url(#lg-leaf)" />
      <circle cx="32" cy="12" r="3" fill="#FFD166" />
      <path d="M18 56 C24 50 40 50 46 56 Z" fill="#8A5A3B" />
    </svg>
  );
}

export function Logo({ className, withSlogan = false }: { className?: string; withSlogan?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <LogoMark className="h-11 w-11 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-[family-name:var(--font-kufi)] text-2xl font-extrabold text-leaf-deep">غِراس</span>
        {withSlogan ? <span className="mt-1 text-xs font-semibold text-ink-soft">نغرس اليوم ليُزهر الغد</span> : null}
      </span>
    </span>
  );
}
