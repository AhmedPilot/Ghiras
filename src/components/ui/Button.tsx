import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "sun" | "danger" | "soft";
type Size = "md" | "lg" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-[family-name:var(--font-display)] font-bold transition-transform duration-150 active:translate-y-[2px] disabled:cursor-not-allowed disabled:opacity-50 select-none";
const variants: Record<Variant, string> = {
  primary: "bg-leaf-strong text-white shadow-[var(--shadow-pop)] hover:bg-leaf-deep",
  secondary: "bg-white text-leaf-deep ring-2 ring-leaf/30 shadow-[0_4px_0_0_rgb(20_92_70/0.15)] hover:ring-leaf",
  ghost: "bg-transparent text-leaf-deep hover:bg-mint",
  sun: "bg-sun text-ink shadow-[0_4px_0_0_#d9a93a] hover:brightness-105",
  danger: "bg-[#B83227] text-white shadow-[0_4px_0_0_#7d1f18] hover:brightness-105",
  soft: "bg-mint text-leaf-deep hover:bg-[#cdf0dc]",
};
const sizes: Record<Size, string> = {
  sm: "min-h-12 px-4 text-base",
  md: "min-h-12 px-6 text-lg",
  lg: "min-h-14 px-8 text-xl",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; children: ReactNode }) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}
