/**
 * Predefined, non-identifying profile avatars. Children never upload photos: "boy" and "girl" are two
 * illustrated portraits supplied by the project owner (public/avatars), the rest are original SVG.
 */
export const AVATARS = [
  "boy",
  "girl",
  "tulip",
  "butterfly",
  "bird",
  "fish",
  "sun",
  "moon",
  "turtle",
  "cactus",
] as const;
export type AvatarKey = (typeof AVATARS)[number];

/** Round SVG coordinates so server and browser trig results match during hydration. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Illustrated portraits (owner-provided artwork, not photos of real children). */
const PORTRAITS: Partial<Record<AvatarKey, string>> = {
  boy: "/avatars/boy.webp",
  girl: "/avatars/girl.webp",
};
/** The portrait image of an avatar, if it has one (used for the player's face in games). */
export const avatarPortrait = (name: string | undefined) =>
  name ? PORTRAITS[name as AvatarKey] : undefined;

const BG: Record<AvatarKey, string> = {
  boy: "#E3D2FB",
  girl: "#E3D2FB",
  tulip: "#FFE6D8",
  butterfly: "#EDE7FF",
  bird: "#E5F5FF",
  fish: "#DDF6FF",
  sun: "#FFF1CC",
  moon: "#E6E9FF",
  turtle: "#DDF6E8",
  cactus: "#F0F7DD",
};
const S = "#145C46";

export const AVATAR_LABELS: Record<AvatarKey, string> = {
  boy: "ولد",
  girl: "بنت",
  tulip: "زهرة التوليب",
  butterfly: "فراشة",
  bird: "عصفور",
  fish: "سمكة",
  sun: "شمس",
  moon: "هلال",
  turtle: "سلحفاة",
  cactus: "صبّار",
};

function Eyes({ y = 46 }: { y?: number }) {
  return (
    <g fill={S}>
      <circle cx="42" cy={y} r="3" />
      <circle cx="54" cy={y} r="3" />
    </g>
  );
}

export function Avatar({
  name,
  className,
}: {
  name: AvatarKey | string;
  className?: string;
}) {
  const key = (AVATARS as readonly string[]).includes(name)
    ? (name as AvatarKey)
    : "tulip";
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <circle cx="48" cy="48" r="46" fill={BG[key]} />
      {PORTRAITS[key] ? (
        <>
          <clipPath id={`avatar-clip-${key}`}>
            <circle cx="48" cy="48" r="46" />
          </clipPath>
          <image
            href={PORTRAITS[key]}
            x="2"
            y="2"
            width="92"
            height="92"
            clipPath={`url(#avatar-clip-${key})`}
            preserveAspectRatio="xMidYMid slice"
          />
        </>
      ) : null}
      {key === "tulip" && (
        <g>
          <path d="M48 84 V56" stroke="#1F7F59" strokeWidth="4" />
          <path
            d="M48 72 C 38 70, 32 62, 32 58 C 40 58, 46 64, 48 72 Z"
            fill="#45AE7C"
          />
          <path
            d="M30 34 L38 42 L48 28 L58 42 L66 34 L64 52 C 62 60, 56 64, 48 64 C 40 64, 34 60, 32 52 Z"
            fill="#FF9F68"
            stroke={S}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <Eyes y={50} />
        </g>
      )}
      {key === "butterfly" && (
        <g>
          <ellipse
            cx="34"
            cy="40"
            rx="14"
            ry="16"
            fill="#A78BFA"
            stroke={S}
            strokeWidth="2.5"
          />
          <ellipse
            cx="62"
            cy="40"
            rx="14"
            ry="16"
            fill="#A78BFA"
            stroke={S}
            strokeWidth="2.5"
          />
          <ellipse
            cx="36"
            cy="64"
            rx="10"
            ry="11"
            fill="#74C9F4"
            stroke={S}
            strokeWidth="2.5"
          />
          <ellipse
            cx="60"
            cy="64"
            rx="10"
            ry="11"
            fill="#74C9F4"
            stroke={S}
            strokeWidth="2.5"
          />
          <rect x="43" y="28" width="10" height="46" rx="5" fill="#183B35" />
          <path
            d="M45 28 q -6 -10 -10 -10 M51 28 q 6 -10 10 -10"
            stroke={S}
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}
      {key === "bird" && (
        <g>
          <ellipse
            cx="48"
            cy="52"
            rx="24"
            ry="22"
            fill="#74C9F4"
            stroke={S}
            strokeWidth="2.5"
          />
          <path
            d="M36 56 C 44 50, 54 52, 58 62 C 48 66, 40 64, 36 56 Z"
            fill="#E5F5FF"
          />
          <path
            d="M70 50 L82 54 L70 58 Z"
            fill="#FFD166"
            stroke={S}
            strokeWidth="2"
          />
          <circle cx="58" cy="44" r="3.5" fill={S} />
          <path d="M40 30 C 44 22, 52 22, 52 30" fill="#26966B" />
        </g>
      )}
      {key === "fish" && (
        <g>
          <path
            d="M20 48 C 30 30, 58 28, 70 48 C 58 68, 30 66, 20 48 Z"
            fill="#FF9F68"
            stroke={S}
            strokeWidth="2.5"
          />
          <path
            d="M70 48 L84 36 L84 60 Z"
            fill="#FFD166"
            stroke={S}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="44" r="3.5" fill={S} />
          <path
            d="M44 40 q 6 8 0 16"
            stroke="#fff"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="20" cy="26" r="3" fill="#74C9F4" />
          <circle cx="28" cy="18" r="2" fill="#74C9F4" />
        </g>
      )}
      {key === "sun" && (
        <g>
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i * Math.PI) / 5;
            return (
              <line
                key={i}
                x1={r2(48 + Math.cos(a) * 26)}
                y1={r2(48 + Math.sin(a) * 26)}
                x2={r2(48 + Math.cos(a) * 36)}
                y2={r2(48 + Math.sin(a) * 36)}
                stroke="#FF9F68"
                strokeWidth="4"
                strokeLinecap="round"
              />
            );
          })}
          <circle
            cx="48"
            cy="48"
            r="20"
            fill="#FFD166"
            stroke={S}
            strokeWidth="2.5"
          />
          <Eyes y={45} />
          <path
            d="M42 54 q 6 5 12 0"
            stroke={S}
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}
      {key === "moon" && (
        <g>
          <path
            d="M56 18 A 30 30 0 1 0 74 66 A 24 24 0 1 1 56 18 Z"
            fill="#FFD166"
            stroke={S}
            strokeWidth="2.5"
          />
          <circle cx="70" cy="26" r="2.5" fill="#A78BFA" />
          <circle cx="78" cy="40" r="2" fill="#A78BFA" />
          <circle cx="36" cy="46" r="3" fill={S} />
          <path
            d="M32 56 q 6 5 12 0"
            stroke={S}
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}
      {key === "turtle" && (
        <g>
          <ellipse
            cx="74"
            cy="56"
            rx="9"
            ry="8"
            fill="#7FD1A6"
            stroke={S}
            strokeWidth="2.5"
          />
          <circle cx="76" cy="54" r="2" fill={S} />
          <path
            d="M18 64 C 18 40, 66 40, 66 64 Z"
            fill="#26966B"
            stroke={S}
            strokeWidth="2.5"
          />
          <path
            d="M30 52 l6 -6 l8 0 l6 6 l-6 6 l-8 0 Z"
            fill="#45AE7C"
            stroke={S}
            strokeWidth="2"
          />
          <rect
            x="22"
            y="62"
            width="10"
            height="10"
            rx="4"
            fill="#7FD1A6"
            stroke={S}
            strokeWidth="2"
          />
          <rect
            x="52"
            y="62"
            width="10"
            height="10"
            rx="4"
            fill="#7FD1A6"
            stroke={S}
            strokeWidth="2"
          />
        </g>
      )}
      {key === "cactus" && (
        <g>
          <path
            d="M34 82 L62 82 L58 70 L38 70 Z"
            fill="#FF9F68"
            stroke={S}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect
            x="38"
            y="24"
            width="20"
            height="48"
            rx="10"
            fill="#45AE7C"
            stroke={S}
            strokeWidth="2.5"
          />
          <path
            d="M38 48 h-8 a 6 6 0 0 1 -6 -6 v-8"
            stroke={S}
            strokeWidth="2.5"
            fill="#45AE7C"
          />
          <path
            d="M58 44 h8 a 6 6 0 0 0 6 -6 v-6"
            stroke={S}
            strokeWidth="2.5"
            fill="none"
          />
          <circle cx="48" cy="20" r="5" fill="#FF9F68" />
          <Eyes y={44} />
        </g>
      )}
    </svg>
  );
}
