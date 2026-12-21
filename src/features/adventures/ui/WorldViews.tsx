import {
  companions,
  flowerCount,
  kindPieces,
  type KindActivity,
} from "../logic/kindWorld";
import { albumSparkles, skyAlbum } from "../logic/prayerSky";

/** Fixed flower spots on the grass (deterministic, so server and client markup agree). */
const FLOWER_SPOTS = Array.from({ length: 30 }, (_, i) => ({
  x: 14 + ((i * 53) % 292),
  y: 150 + ((i * 17) % 26),
  c: ["#F28CA5", "#FFD166", "#FFFFFF", "#B58CF2"][i % 4],
}));
const PLOTS = [
  { x: 42, y: 128 },
  { x: 102, y: 104 },
  { x: 160, y: 130 },
  { x: 218, y: 104 },
  { x: 278, y: 128 },
];

/**
 * حيّ الخير: the child's own neighbourhood. Each kindness builds its corner in three steps, helped
 * friends appear, and every finished run plants a flower. Places and animals only.
 */
export function KindNeighbourhood({
  activities,
  completed,
  plays,
  highlight,
  className = "",
}: {
  activities: KindActivity[];
  completed: string[];
  plays: number;
  highlight?: string | null;
  className?: string;
}) {
  const pieces = kindPieces(activities, completed);
  const friends = companions(pieces);
  const flowers = flowerCount(plays);
  const built = pieces.reduce((a, p) => a + p.level, 0);
  const lv = (id: string) =>
    pieces.find((p) => p.activityId === id)?.level ?? 0;
  return (
    <svg
      viewBox="0 0 320 180"
      className={className}
      role="img"
      aria-label={`حيّ الخير: بنيت ${built} من ${activities.length * 3}، وفيه ${flowers} زهرة`}
      data-testid="kind-hood"
      data-built={built}
      data-flowers={flowers}
    >
      <defs>
        <linearGradient id="kh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CDEFFF" />
          <stop offset="1" stopColor="#EAF8FF" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#kh-sky)" />
      <circle cx="40" cy="30" r="14" fill="#FFD166" />
      <path d="M0 92 Q80 70 160 88 T320 84 V180 H0 Z" fill="#9FDCAE" />
      <path
        d="M0 150 C60 120 110 160 160 140 S260 112 320 146"
        fill="none"
        stroke="#F3E2C0"
        strokeWidth="14"
        strokeLinecap="round"
      />
      {FLOWER_SPOTS.slice(0, flowers).map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y})`}>
          <rect x="-0.5" y="0" width="1" height="5" fill="#3E8E5A" />
          <circle r="2.6" fill={f.c} />
          <circle r="1" fill="#E0A800" />
        </g>
      ))}
      {activities.map((a, i) => {
        const p = PLOTS[i % PLOTS.length];
        const level = lv(a.id);
        return (
          <g
            key={a.id}
            transform={`translate(${p.x} ${p.y})`}
            data-piece={a.id}
            data-level={level}
          >
            {highlight === a.id ? (
              <circle
                r="30"
                fill="#FFF3C4"
                className="motion-safe:animate-pulse"
              />
            ) : null}
            {level === 0 ? (
              <g opacity="0.7">
                <ellipse rx="20" ry="7" cy="8" fill="#C9A77A" />
                <rect x="-1.5" y="-14" width="3" height="20" fill="#8A5A3B" />
                <rect x="-9" y="-20" width="18" height="11" rx="2" fill="#FFF8EC" />
                <text y="-11" textAnchor="middle" fontSize="9" fontWeight="800" fill="#8A5A3B">
                  ؟
                </text>
              </g>
            ) : (
              <Piece id={a.id} level={level} />
            )}
          </g>
        );
      })}
      {friends.includes("cat") ? (
        <g transform="translate(124 120)" data-friend="cat">
          <ellipse rx="7" ry="4.5" fill="#F2A65A" />
          <circle cx="-6" cy="-4" r="4" fill="#F2A65A" />
          <path d="M-9 -7 L-8 -11 L-6 -7 Z M-5 -7 L-3 -11 L-2 -7 Z" fill="#F2A65A" />
          <path d="M7 0 Q12 -6 9 -9" stroke="#F2A65A" strokeWidth="2" fill="none" />
        </g>
      ) : null}
      {friends.includes("friend") ? (
        <g transform="translate(184 116)" data-friend="friend">
          <circle cy="-14" r="5" fill="#F5C9A0" />
          <rect x="-5" y="-9" width="10" height="12" rx="3" fill="#7BC4E8" />
          <rect x="-4" y="3" width="3" height="7" fill="#355C7D" />
          <rect x="1" y="3" width="3" height="7" fill="#355C7D" />
        </g>
      ) : null}
      {friends.includes("bird") ? (
        <g transform="translate(60 60)" data-friend="bird">
          <ellipse rx="5" ry="3.5" fill="#7B5CF0" />
          <circle cx="4" cy="-2" r="2.5" fill="#7B5CF0" />
          <path d="M6 -2 L9 -1 L6 0 Z" fill="#FFB347" />
        </g>
      ) : null}
    </svg>
  );
}

function Piece({ id, level }: { id: string; level: number }) {
  switch (id) {
    case "remove-obstacle":
      return (
        <g>
          <ellipse rx="20" ry="6" cy="8" fill="#E8D5AE" />
          {level >= 2 ? (
            <g>
              <rect x="-3" y="-18" width="6" height="22" fill="#8A5A3B" />
              <circle cy="-26" r="15" fill="#3E8E5A" />
              <circle cx="-9" cy="-20" r="9" fill="#4FA56B" />
            </g>
          ) : (
            <path d="M-14 6 l6 -3 l6 3 l6 -3 l6 3" stroke="#B9A57E" strokeWidth="2" fill="none" />
          )}
          {level >= 3 ? (
            <g>
              <rect x="8" y="-2" width="18" height="4" rx="1" fill="#B07A45" />
              <rect x="10" y="2" width="2" height="6" fill="#8A5A3B" />
              <rect x="22" y="2" width="2" height="6" fill="#8A5A3B" />
              <circle cx="-18" cy="4" r="3" fill="#F28CA5" />
              <circle cx="-12" cy="8" r="3" fill="#FFD166" />
            </g>
          ) : null}
        </g>
      );
    case "water-cat":
      return (
        <g>
          <ellipse cx="12" cy="8" rx="8" ry="3" fill="#7BC4E8" stroke="#4B8FB5" />
          {level >= 2 ? (
            <g>
              <rect x="-20" y="-12" width="22" height="18" fill="#F6C177" />
              <path d="M-23 -12 L-9 -24 L5 -12 Z" fill="#D9684C" />
              <path d="M-13 6 v-8 a4 4 0 0 1 8 0 v8 Z" fill="#8A5A3B" />
            </g>
          ) : null}
          {level >= 3 ? (
            <g>
              <rect x="20" y="-26" width="2" height="30" fill="#8A5A3B" />
              <rect x="13" y="-36" width="16" height="12" fill="#FFD166" />
              <path d="M11 -36 L21 -44 L31 -36 Z" fill="#7B5CF0" />
              <circle cx="21" cy="-30" r="2.5" fill="#8A5A3B" />
            </g>
          ) : null}
        </g>
      );
    case "help-books":
      return (
        <g>
          {level >= 3 ? (
            <g>
              <rect x="-24" y="-26" width="48" height="34" fill="#FFF8EC" stroke="#C9A77A" />
              <path d="M-28 -26 L0 -40 L28 -26 Z" fill="#3E8E5A" />
            </g>
          ) : null}
          <rect x="-14" y="-12" width="28" height="18" fill="#B07A45" />
          <rect x="-12" y="-10" width="5" height="7" fill="#F28CA5" />
          <rect x="-6" y="-10" width="4" height="7" fill="#7BC4E8" />
          <rect x="-1" y="-10" width="5" height="7" fill="#FFD166" />
          {level >= 2 ? (
            <g>
              <rect x="-12" y="-2" width="5" height="6" fill="#7B5CF0" />
              <rect x="-6" y="-2" width="5" height="6" fill="#3E8E5A" />
              <ellipse cx="22" cy="6" rx="9" ry="4" fill="#F28CA5" />
            </g>
          ) : null}
        </g>
      );
    case "recycle":
      return (
        <g>
          {level >= 3 ? (
            <g>
              <circle cx="-20" cy="-6" r="8" fill="#4FA56B" />
              <circle cx="22" cy="-6" r="8" fill="#4FA56B" />
            </g>
          ) : null}
          <rect x="-6" y="-12" width="12" height="18" rx="2" fill="#3E8E5A" />
          <text y="0" textAnchor="middle" fontSize="9" fill="#FFFFFF">
            ♻
          </text>
          {level >= 2 ? (
            <g>
              <rect x="-20" y="-8" width="11" height="14" rx="2" fill="#4B8FB5" />
              <rect x="9" y="-8" width="11" height="14" rx="2" fill="#E0A800" />
            </g>
          ) : null}
        </g>
      );
    case "lost-item":
      return (
        <g>
          {level >= 2 ? (
            <g>
              <rect x="-16" y="-18" width="32" height="24" fill="#FFF8EC" stroke="#C9A77A" />
              <path d="M-20 -18 h40 l-4 -8 h-32 Z" fill="#D9684C" />
              <rect x="-6" y="-8" width="12" height="9" rx="2" fill="#B07A45" />
            </g>
          ) : (
            <g>
              <rect x="-1.5" y="-14" width="3" height="20" fill="#8A5A3B" />
              <rect x="-11" y="-22" width="22" height="11" rx="2" fill="#FFD166" />
            </g>
          )}
          {level >= 3 ? (
            <g>
              <rect x="20" y="-28" width="2" height="34" fill="#355C7D" />
              <circle cx="21" cy="-30" r="5" fill="#FFE38A" />
              <circle cx="21" cy="-30" r="9" fill="#FFE38A" opacity="0.35" />
            </g>
          ) : null}
        </g>
      );
    default:
      return null;
  }
}

const SKY_SPOTS = Array.from({ length: 60 }, (_, i) => ({
  x: 8 + ((i * 47) % 304),
  y: 8 + ((i * 29) % 160),
}));
/** Right to left along a smiling arc, so Fajr starts on the right as Arabic reads. */
const CONSTELLATIONS = [
  { x: 272, y: 62 },
  { x: 222, y: 108 },
  { x: 160, y: 126 },
  { x: 98, y: 108 },
  { x: 48, y: 62 },
];
const SHAPES: Record<number, [number, number][]> = {
  2: [
    [-10, 0],
    [10, -4],
  ],
  3: [
    [-12, 4],
    [0, -10],
    [12, 4],
  ],
  4: [
    [-12, 0],
    [0, -12],
    [12, 0],
    [0, 12],
  ],
};

/**
 * سمائي: one constellation per prayer with as many stars as its rak'ahs (from reviewed content). It
 * brightens as the child learns, counts alone and revises; flying the whole day forms a crescent.
 */
export function SkyAlbum({
  prayers,
  completed,
  plays,
  highlight,
  className = "",
}: {
  prayers: { id: string; nameAr: string; rakahs: number }[];
  completed: string[];
  plays: number;
  highlight?: string | null;
  className?: string;
}) {
  const album = skyAlbum(prayers, completed);
  const sparkles = albumSparkles(plays);
  const lit = album.stars.filter((s) => s.level > 0).length;
  return (
    <svg
      viewBox="0 0 320 180"
      className={className}
      role="img"
      aria-label={`سمائي: أضاءت ${lit} من ${prayers.length} صلوات${album.crescent ? "، وظهر الهلال" : ""}`}
      data-testid="sky-album"
      data-lit={lit}
      data-crescent={album.crescent ? "1" : "0"}
    >
      <defs>
        <linearGradient id="sa-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B2450" />
          <stop offset="1" stopColor="#3B4A8C" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" rx="0" fill="url(#sa-sky)" />
      {SKY_SPOTS.slice(0, sparkles).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i % 3 ? 0.8 : 1.3} fill="#FFFFFF" opacity="0.8" />
      ))}
      {album.crescent ? (
        <g data-testid="sky-crescent">
          <circle cx="160" cy="44" r="26" fill="#FFE38A" opacity="0.25" />
          <path d="M170 22 A24 24 0 1 0 170 66 A18 18 0 1 1 170 22 Z" fill="#FFD166" />
        </g>
      ) : null}
      {album.stars.map((s, i) => {
        const c = CONSTELLATIONS[i % CONSTELLATIONS.length];
        const pts = SHAPES[s.rakahs] ?? SHAPES[4];
        const fill =
          s.level === 0 ? "none" : s.level === 1 ? "#DFE7FF" : "#FFD166";
        const name = prayers.find((p) => p.id === s.prayerId)?.nameAr ?? "";
        return (
          <g
            key={s.prayerId}
            transform={`translate(${c.x} ${c.y})`}
            data-constellation={s.prayerId}
            data-level={s.level}
          >
            {highlight === s.prayerId ? (
              <circle r="24" fill="#FFE38A" opacity="0.3" className="motion-safe:animate-pulse" />
            ) : null}
            {s.level >= 3 ? (
              <polyline
                points={pts.map(([x, y]) => `${x},${y}`).join(" ")}
                fill="none"
                stroke="#FFE38A"
                strokeWidth="1"
                opacity="0.8"
              />
            ) : null}
            {pts.map(([x, y], k) => (
              <path
                key={k}
                transform={`translate(${x} ${y})`}
                d="M0 -5 L1.5 -1.5 L5 0 L1.5 1.5 L0 5 L-1.5 1.5 L-5 0 L-1.5 -1.5 Z"
                fill={fill}
                stroke={s.level === 0 ? "#FFFFFF" : "none"}
                strokeOpacity="0.35"
                strokeDasharray={s.level === 0 ? "1.5 1.5" : undefined}
              />
            ))}
            <text y="26" textAnchor="middle" fontSize="10" fontWeight="800" fill="#FFFFFF" opacity={s.level ? 1 : 0.55}>
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
