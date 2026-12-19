/**
 * Illustrated destination icons, readable by children who cannot read yet.
 * Original SVG artwork, each on a soft organic blob.
 */
import type { ReactNode } from "react";

/** Round SVG coordinates so server and browser trig results match during hydration. */
const r2 = (n: number) => Math.round(n * 100) / 100;

export type CategoryKey =
  | "prayer"
  | "wudu"
  | "quran"
  | "stories"
  | "akhlaq"
  | "adhkar"
  | "games"
  | "garden"
  | "family"
  | "challenges"
  | "achievements"
  | "parents"
  | "favorites"
  | "home"
  | "learn"
  | "profile";

const BG: Record<CategoryKey, string> = {
  prayer: "#DDF6E8",
  wudu: "#E5F5FF",
  quran: "#FFF1CC",
  stories: "#EDE7FF",
  akhlaq: "#FFE6D8",
  adhkar: "#E5F5FF",
  games: "#FFF1CC",
  garden: "#DDF6E8",
  family: "#FFE6D8",
  challenges: "#EDE7FF",
  achievements: "#FFF1CC",
  parents: "#E5F5FF",
  favorites: "#FFE6D8",
  home: "#DDF6E8",
  learn: "#FFF1CC",
  profile: "#EDE7FF",
};

const S = "#145C46";

const art: Record<CategoryKey, ReactNode> = {
  prayer: (
    <g>
      <path d="M30 78 L30 40 C30 26 40 18 48 18 C56 18 66 26 66 40 L66 78 Z" fill="#26966B" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M37 72 L37 42 C37 32 43 26 48 26 C53 26 59 32 59 42 L59 72 Z" fill="#DDF6E8" />
      <path d="M48 34 l3 6 l6 1 l-4.5 4 l1 6 l-5.5 -3 l-5.5 3 l1 -6 l-4.5 -4 l6 -1 Z" fill="#FFD166" />
      <path d="M30 78 h36" stroke="#FFD166" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 7" />
    </g>
  ),
  wudu: (
    <g>
      <path d="M48 16 C 36 34, 28 46, 28 58 C 28 70, 37 80, 48 80 C 59 80, 68 70, 68 58 C 68 46, 60 34, 48 16 Z" fill="#74C9F4" stroke={S} strokeWidth="3" />
      <path d="M40 56 C 40 64, 44 70, 50 72" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M72 24 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" fill="#FFD166" />
    </g>
  ),
  quran: (
    <g>
      <path d="M20 70 L48 82 L76 70 L70 66 L48 74 L26 66 Z" fill="#8A5A3B" stroke={S} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M22 30 C 34 26, 44 28, 48 34 L48 72 C 44 66, 34 64, 22 68 Z" fill="#26966B" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M74 30 C 62 26, 52 28, 48 34 L48 72 C 52 66, 62 64, 74 68 Z" fill="#26966B" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M28 36 C 36 34, 42 36, 44 40 M28 44 C 36 42, 42 44, 44 48 M68 36 C 60 34, 54 36, 52 40 M68 44 C 60 42, 54 44, 52 48" stroke="#FFD166" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>
  ),
  stories: (
    <g>
      <path d="M18 34 L48 40 L78 34 L78 76 L48 82 L18 76 Z" fill="#fff" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M48 40 L48 82" stroke={S} strokeWidth="3" />
      <path d="M26 66 C 32 56, 38 56, 42 62" stroke="#26966B" strokeWidth="3" fill="none" />
      <path d="M54 66 l6 -10 l6 10 Z" fill="#74C9F4" />
      <path d="M60 22 a 8 8 0 1 0 8 12 a 6 6 0 1 1 -8 -12" fill="#FFD166" />
      <circle cx="34" cy="22" r="2.5" fill="#A78BFA" />
      <circle cx="44" cy="14" r="2" fill="#A78BFA" />
    </g>
  ),
  akhlaq: (
    <g>
      <path d="M48 78 C 20 60, 18 40, 30 32 C 38 26, 46 30, 48 36 C 50 30, 58 26, 66 32 C 78 40, 76 60, 48 78 Z" fill="#FF9F68" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M48 36 C 46 26, 50 20, 48 14" stroke="#1F7F59" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 20 C 42 12, 34 12, 32 16 C 36 22, 44 22, 48 20 Z" fill="#45AE7C" />
      <path d="M48 18 C 54 10, 62 10, 64 14 C 60 20, 52 20, 48 18 Z" fill="#26966B" />
      <ellipse cx="38" cy="44" rx="5" ry="3" fill="#fff" opacity="0.6" />
    </g>
  ),
  adhkar: (
    <g>
      <circle cx="48" cy="48" r="26" fill="none" stroke="#A78BFA" strokeWidth="2" strokeDasharray="0.1 12" strokeLinecap="round" />
      {Array.from({ length: 11 }).map((_, i) => {
        const a = (i / 11) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={r2(48 + Math.cos(a) * 26)} cy={r2(48 + Math.sin(a) * 26)} r="5.5" fill={i === 0 ? "#FFD166" : "#74C9F4"} stroke={S} strokeWidth="2" />;
      })}
      <path d="M48 74 L48 86" stroke={S} strokeWidth="3" strokeLinecap="round" />
      <path d="M44 86 L52 86 L50 92 L46 92 Z" fill="#A78BFA" />
      <path d="M44 38 a 10 10 0 1 0 12 14 a 8 8 0 1 1 -12 -14" fill="#FFD166" />
    </g>
  ),
  games: (
    <g>
      <path d="M22 30 h18 a6 6 0 1 1 12 0 h18 v18 a6 6 0 1 0 0 12 v18 h-48 v-18 a6 6 0 1 1 0 -12 Z" fill="#FFD166" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M46 46 l3 6 l6 1 l-4.5 4 l1 6 l-5.5 -3 l-5.5 3 l1 -6 l-4.5 -4 l6 -1 Z" fill="#FF9F68" />
    </g>
  ),
  garden: (
    <g>
      <path d="M30 62 L66 62 L60 84 L36 84 Z" fill="#FF9F68" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M48 62 L48 40" stroke="#8A5A3B" strokeWidth="5" strokeLinecap="round" />
      <circle cx="48" cy="32" r="18" fill="#26966B" stroke={S} strokeWidth="3" />
      <circle cx="36" cy="40" r="10" fill="#45AE7C" />
      <circle cx="60" cy="40" r="10" fill="#45AE7C" />
      <circle cx="44" cy="28" r="3" fill="#FF9F68" />
      <circle cx="54" cy="36" r="3" fill="#FF9F68" />
    </g>
  ),
  family: (
    <g>
      {[
        [30, 58, 1],
        [52, 50, 1.2],
        [72, 64, 0.8],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M0 -14 C 0 -20, 0 -22, 0 -26" stroke="#1F7F59" strokeWidth="3" strokeLinecap="round" />
          <path d="M0 -24 C -6 -32, -14 -30, -14 -26 C -10 -22, -4 -22, 0 -24 Z" fill="#45AE7C" />
          <path d="M0 -24 C 6 -32, 14 -30, 14 -26 C 10 -22, 4 -22, 0 -24 Z" fill="#26966B" />
          <ellipse cx="0" cy="0" rx="13" ry="14" fill={["#7FD1A6", "#5CC58F", "#B8F0CF"][i]} stroke={S} strokeWidth="2.5" />
          <circle cx="-4" cy="-2" r="2" fill={S} />
          <circle cx="4" cy="-2" r="2" fill={S} />
          <path d="M-4 4 q 4 4 8 0" stroke={S} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      ))}
      <path d="M18 80 h60" stroke="#8A5A3B" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  challenges: (
    <g>
      <circle cx="48" cy="50" r="28" fill="#fff" stroke={S} strokeWidth="3" />
      <circle cx="48" cy="50" r="18" fill="#A78BFA" />
      <circle cx="48" cy="50" r="8" fill="#FFD166" />
      <path d="M48 50 L72 24" stroke={S} strokeWidth="3" strokeLinecap="round" />
      <path d="M72 24 l-2 -8 l8 2 l2 8 Z" fill="#FF9F68" />
    </g>
  ),
  achievements: (
    <g>
      <path d="M36 16 L48 40 L60 16" stroke="#74C9F4" strokeWidth="8" fill="none" strokeLinejoin="round" />
      <circle cx="48" cy="58" r="22" fill="#FFD166" stroke={S} strokeWidth="3" />
      <path d="M48 46 l4 8 l8 1 l-6 5.5 l1.5 8 l-7.5 -4 l-7.5 4 l1.5 -8 l-6 -5.5 l8 -1 Z" fill="#fff" />
    </g>
  ),
  parents: (
    <g>
      <path d="M48 14 L74 24 V46 C 74 64, 62 76, 48 82 C 34 76, 22 64, 22 46 V24 Z" fill="#74C9F4" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M48 64 C 34 54, 34 44, 40 40 C 44 38, 47 40, 48 43 C 49 40, 52 38, 56 40 C 62 44, 62 54, 48 64 Z" fill="#fff" />
    </g>
  ),
  favorites: (
    <g>
      <path d="M48 16 l9 19 l21 3 l-15 14 l4 21 l-19 -10 l-19 10 l4 -21 l-15 -14 l21 -3 Z" fill="#FFD166" stroke={S} strokeWidth="3" strokeLinejoin="round" />
    </g>
  ),
  home: (
    <g>
      <path d="M18 48 L48 22 L78 48" stroke={S} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 44 V78 H70 V44 L48 26 Z" fill="#fff" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M42 78 V62 a 6 6 0 0 1 12 0 V78 Z" fill="#26966B" />
      <circle cx="48" cy="44" r="6" fill="#FFD166" />
    </g>
  ),
  learn: (
    <g>
      <path d="M18 34 L48 40 L78 34 L78 76 L48 82 L18 76 Z" fill="#fff" stroke={S} strokeWidth="3" strokeLinejoin="round" />
      <path d="M48 40 L48 82" stroke={S} strokeWidth="3" />
      <path d="M48 40 C 46 30, 50 24, 48 18" stroke="#1F7F59" strokeWidth="3" strokeLinecap="round" />
      <path d="M48 24 C 42 16, 34 16, 32 20 C 36 26, 44 26, 48 24 Z" fill="#45AE7C" />
      <path d="M48 22 C 54 14, 62 14, 64 18 C 60 24, 52 24, 48 22 Z" fill="#26966B" />
    </g>
  ),
  profile: (
    <g>
      <circle cx="48" cy="40" r="16" fill="#A78BFA" stroke={S} strokeWidth="3" />
      <path d="M22 80 C 24 64, 34 58, 48 58 C 62 58, 72 64, 74 80 Z" fill="#A78BFA" stroke={S} strokeWidth="3" strokeLinejoin="round" />
    </g>
  ),
};

export function CategoryArt({ name, className, blob = true }: { name: CategoryKey; className?: string; blob?: boolean }) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      {blob ? (
        <path
          d="M48 4 C 70 4, 92 18, 92 44 C 92 72, 74 92, 48 92 C 22 92, 4 74, 4 48 C 4 22, 26 4, 48 4 Z"
          fill={BG[name]}
        />
      ) : null}
      {art[name]}
    </svg>
  );
}
