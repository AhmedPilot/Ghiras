/**
 * Nabta (نَبْتَة) — Ghiras' original seedling mascot.
 * Pure SVG, no external assets. Seven moods.
 */
import type { SVGProps } from "react";

export type NabtaMood = "happy" | "thinking" | "encouraging" | "celebrating" | "reading" | "sleeping" | "welcoming";

type Props = SVGProps<SVGSVGElement> & { mood?: NabtaMood; title?: string; animated?: boolean };

export function Nabta({ mood = "happy", title, animated = true, ...props }: Props) {
  const uid = `nb-${mood}`;
  const leafAnim = animated ? "animate-sway" : undefined;
  const leftLeafRot = mood === "celebrating" ? -28 : mood === "welcoming" ? -40 : mood === "encouraging" ? -18 : mood === "sleeping" ? 18 : 0;
  const rightLeafRot = mood === "celebrating" ? 28 : mood === "sleeping" ? -14 : mood === "thinking" ? 10 : 0;

  return (
    <svg viewBox="0 0 200 220" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} {...props}>
      {title ? <title>{title}</title> : null}
      <defs>
        <radialGradient id={`${uid}-body`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#B8F0CF" />
          <stop offset="55%" stopColor="#5CC58F" />
          <stop offset="100%" stopColor="#26966B" />
        </radialGradient>
        <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8BE0AE" />
          <stop offset="100%" stopColor="#26966B" />
        </linearGradient>
        <linearGradient id={`${uid}-soil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B9825C" />
          <stop offset="100%" stopColor="#8A5A3B" />
        </linearGradient>
      </defs>

      {/* ground shadow + soil mound */}
      <ellipse cx="100" cy="206" rx="62" ry="9" fill="#145C46" opacity="0.12" />
      <path d="M46 200 C 56 182, 144 182, 154 200 Z" fill={`url(#${uid}-soil)`} />

      {/* stem */}
      <path d="M100 92 C 98 78, 102 70, 100 56" stroke="#1F7F59" strokeWidth="7" strokeLinecap="round" fill="none" />

      {/* leaves */}
      <g className={leafAnim} style={{ transformOrigin: "100px 60px", transformBox: "view-box" }}>
        <g transform={`rotate(${leftLeafRot} 100 60)`}>
          <path d="M99 60 C 80 30, 46 26, 30 38 C 44 64, 78 72, 99 60 Z" fill={`url(#${uid}-leaf)`} stroke="#1F7F59" strokeWidth="2.5" />
          <path d="M96 59 C 76 50, 58 44, 40 40" stroke="#1F7F59" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
        </g>
        <g transform={`rotate(${rightLeafRot} 100 60)`}>
          <path d="M101 58 C 116 24, 152 18, 170 28 C 158 58, 124 70, 101 58 Z" fill={`url(#${uid}-leaf)`} stroke="#1F7F59" strokeWidth="2.5" />
          <path d="M104 57 C 122 46, 140 38, 160 31" stroke="#1F7F59" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
        </g>
      </g>

      {/* body */}
      <path
        d="M100 88 C 146 88, 164 120, 162 150 C 160 182, 134 198, 100 198 C 66 198, 40 182, 38 150 C 36 120, 54 88, 100 88 Z"
        fill={`url(#${uid}-body)`}
        stroke="#1F7F59"
        strokeWidth="3"
      />
      <ellipse cx="78" cy="112" rx="14" ry="8" fill="#fff" opacity="0.45" transform="rotate(-25 78 112)" />

      {/* cheeks */}
      <ellipse cx="66" cy="160" rx="10" ry="6" fill="#FF9F68" opacity="0.55" />
      <ellipse cx="134" cy="160" rx="10" ry="6" fill="#FF9F68" opacity="0.55" />

      <Face mood={mood} />
      <Extras mood={mood} uid={uid} />
    </svg>
  );
}

function Eye({ cx, cy, look = 0 }: { cx: number; cy: number; look?: number }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy} rx="11" ry="13" fill="#fff" stroke="#183B35" strokeWidth="2" />
      <circle cx={cx + look} cy={cy + 2} r="6.5" fill="#183B35" />
      <circle cx={cx + look + 2.5} cy={cy - 1} r="2.2" fill="#fff" />
    </g>
  );
}

function Face({ mood }: { mood: NabtaMood }) {
  switch (mood) {
    case "sleeping":
      return (
        <g stroke="#183B35" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M70 142 q 8 7 16 0" />
          <path d="M114 142 q 8 7 16 0" />
          <path d="M92 168 q 8 5 16 0" />
        </g>
      );
    case "thinking":
      return (
        <g>
          <Eye cx={78} cy={140} look={3} />
          <path d="M112 141 q 10 -6 20 0" stroke="#183B35" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M90 170 q 8 -3 18 2" stroke="#183B35" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
    case "celebrating":
      return (
        <g>
          <path d="M68 142 q 10 -12 20 0" stroke="#183B35" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M112 142 q 10 -12 20 0" stroke="#183B35" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M82 160 q 18 26 36 0 Z" fill="#183B35" />
          <path d="M90 168 q 10 8 20 0" fill="#FF7B7B" />
        </g>
      );
    case "reading":
      return (
        <g>
          <Eye cx={80} cy={138} look={0} />
          <Eye cx={120} cy={138} look={0} />
          <path d="M90 162 q 10 7 20 0" stroke="#183B35" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      );
    default:
      return (
        <g>
          <Eye cx={80} cy={138} />
          <Eye cx={120} cy={138} />
          <path
            d={mood === "encouraging" ? "M86 162 q 14 14 28 0" : "M84 160 q 16 16 32 0"}
            stroke="#183B35"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
  }
}

function Extras({ mood, uid }: { mood: NabtaMood; uid: string }) {
  if (mood === "sleeping")
    return (
      <g fill="#A78BFA" fontFamily="var(--font-display)" fontWeight="800">
        <text x="150" y="92" fontSize="22">z</text>
        <text x="166" y="72" fontSize="16">z</text>
        <text x="178" y="56" fontSize="12">z</text>
      </g>
    );
  if (mood === "thinking")
    return (
      <g fill="#74C9F4">
        <circle cx="160" cy="98" r="5" />
        <circle cx="172" cy="80" r="8" />
        <circle cx="182" cy="56" r="12" />
      </g>
    );
  if (mood === "celebrating")
    return (
      <g>
        {[
          [24, 90, "#FFD166"],
          [176, 96, "#FF9F68"],
          [30, 150, "#A78BFA"],
          [178, 150, "#74C9F4"],
          [56, 24, "#FF9F68"],
          [150, 14, "#FFD166"],
        ].map(([x, y, c], i) => (
          <path
            key={i}
            d={`M${x} ${Number(y) - 8} l3 6 l6 2 l-6 2 l-3 6 l-3 -6 l-6 -2 l6 -2 Z`}
            fill={String(c)}
            className="animate-twinkle"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        ))}
      </g>
    );
  if (mood === "reading")
    return (
      <g>
        <path d="M60 176 L100 168 L140 176 L140 204 L100 196 L60 204 Z" fill="#fff" stroke="#145C46" strokeWidth="3" strokeLinejoin="round" />
        <path d="M100 168 L100 196" stroke="#145C46" strokeWidth="3" />
        <path d="M70 182 L92 178 M70 190 L92 186 M108 178 L130 182 M108 186 L130 190" stroke={`#74C9F4`} strokeWidth="2.5" strokeLinecap="round" />
        <title id={`${uid}-book`}>كتاب</title>
      </g>
    );
  if (mood === "encouraging")
    return <path d="M168 120 l4 9 l9 3 l-9 3 l-4 9 l-4 -9 l-9 -3 l9 -3 Z" fill="#FFD166" className="animate-twinkle" />;
  if (mood === "welcoming")
    return (
      <g stroke="#FFD166" strokeWidth="3" strokeLinecap="round">
        <path d="M18 54 l-8 -6 M22 42 l-6 -10 M30 34 l-2 -11" />
      </g>
    );
  return null;
}
