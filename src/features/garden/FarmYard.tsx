"use client";
import type { ReactNode } from "react";
import { GrowthStage } from "@/components/illustrations/GrowthStage";
import { Nabta } from "@/components/illustrations/Nabta";
import { GARDEN_COLS } from "@/config/garden";

export type FarmSpot = "dog" | "bowl" | "coop" | "house";
export type FarmBubble = { spot: FarmSpot; text: string; id: number } | null;

/** The farm is drawn on a 640 x 420 board in a simple isometric view. */
export const FARM_W = 640;
export const FARM_H = 460;
/** Half width and half height of one bed (diamond). */
export const TILE_A = 48;
export const TILE_B = 24;
const OX = 320;
const OY = 150;

/** Centre of a bed on the board. Slot 0 is the back corner; rows run towards the front. */
export function tileAt(slot: number) {
  const c = slot % GARDEN_COLS;
  const r = Math.floor(slot / GARDEN_COLS);
  return { x: OX + (c - r) * TILE_A, y: OY + (c + r) * TILE_B, c, r };
}
const iso = (c: number, r: number) => ({ x: OX + (c - r) * TILE_A, y: OY + (c + r) * TILE_B });

/** Hotspots in board units. The board keeps its aspect ratio, so % positions line up. */
const SPOTS: Record<FarmSpot, { x: number; y: number; w: number; h: number }> = {
  dog: { x: 64, y: 316, w: 70, h: 60 },
  bowl: { x: 134, y: 350, w: 52, h: 46 },
  coop: { x: 108, y: 44, w: 96, h: 86 },
  house: { x: 452, y: 20, w: 150, h: 130 },
};
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/**
 * The whole farm: beds of soil inside a wooden fence, the farm house with Nabta at the door, the
 * learning tree, بندق the dog with his kennel and bowl, the hen coop, a pond, and the finished
 * projects of good. Beds come from GardenView (`beds`), drawn back to front. Animals never go
 * hungry or sad. Places and animals only, no people.
 */
/** Grass colours by season: [centre, edge]. */
const GRASS: Record<string, [string, string]> = {
  spring: ["#9BD97A", "#6DBE5A"],
  summer: ["#A6D36A", "#7DB04A"],
  autumn: ["#C9C27A", "#A09A50"],
  winter: ["#C4E3C6", "#94C49A"],
};

export function FarmYard({
  night,
  season = "spring",
  level,
  levelLabel,
  dogFedToday,
  chickensFedToday,
  eggReady,
  eating,
  bubble,
  labels,
  projects,
  beds,
  onSpot,
}: {
  night: boolean;
  season?: string;
  level: number;
  levelLabel: string;
  dogFedToday: boolean;
  chickensFedToday: boolean;
  eggReady: boolean;
  eating: boolean;
  bubble: FarmBubble;
  labels: Record<FarmSpot | "egg", string>;
  projects: ReactNode;
  beds: ReactNode;
  onSpot: (s: FarmSpot) => void;
}) {
  // Field fence corners, a little outside the beds.
  const m = 0.7;
  const corners = [iso(-m, -m), iso(GARDEN_COLS - 1 + m, -m), iso(GARDEN_COLS - 1 + m, 3 + m), iso(-m, 3 + m)];
  const edge = (a: { x: number; y: number }, b: { x: number; y: number }, n: number) =>
    Array.from({ length: n + 1 }, (_, i) => ({ x: Math.round(a.x + ((b.x - a.x) * i) / n), y: Math.round(a.y + ((b.y - a.y) * i) / n) }));
  const backA = edge(corners[0], corners[1], 10);
  const backB = edge(corners[3], corners[0], 7);
  const right = edge(corners[1], corners[2], 7);
  const front = edge(corners[2], corners[3], 10);
  // The gate: an opening in the front fence between posts 4 and 6.
  const frontSegs = [front.slice(0, 5), front.slice(6)];
  const rail = (pts: { x: number; y: number }[], dy: number) => pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y - dy}`).join(" ");
  const post = (p: { x: number; y: number }, k: string) => (
    <path key={k} d={`M${p.x - 2.5} ${p.y + 2} V${p.y - 15} L${p.x} ${p.y - 18} L${p.x + 2.5} ${p.y - 15} V${p.y + 2} Z`} fill="#D9A066" stroke="#9A6B3E" strokeWidth="0.8" />
  );
  const rails = (seg: { x: number; y: number }[], k: string) => (
    <g key={k}>
      <path d={rail(seg, 6)} stroke="#B07A45" strokeWidth="2" fill="none" />
      <path d={rail(seg, 12)} stroke="#B07A45" strokeWidth="2" fill="none" />
    </g>
  );
  const gate = { x: Math.round((front[4].x + front[6].x) / 2), y: Math.round((front[4].y + front[6].y) / 2) };

  return (
    <div className="relative w-full" style={{ aspectRatio: `${FARM_W} / ${FARM_H}` }} data-testid="farm-yard" data-night={night ? "1" : "0"}>
      <svg viewBox={`0 0 ${FARM_W} ${FARM_H}`} className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id="farm-grass" cx="50%" cy="45%" r="75%">
            <stop offset="0" stopColor={(GRASS[season] ?? GRASS.spring)[0]} />
            <stop offset="1" stopColor={(GRASS[season] ?? GRASS.spring)[1]} />
          </radialGradient>
        </defs>
        <rect width={FARM_W} height={FARM_H} fill="url(#farm-grass)" />
        {[[40, 30], [250, 40], [610, 190], [420, 440], [20, 260], [560, 420], [150, 440], [380, 40]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l3 -7 l2 7 l3 -9 l2 9`} stroke="#4E9F45" strokeWidth="1.5" fill="none" />
        ))}

        {/* Pond with stones and lily pads */}
        <g>
          <ellipse cx="58" cy="172" rx="48" ry="24" fill="#5FB7E5" stroke="#B8B2A7" strokeWidth="6" />
          <ellipse cx="46" cy="166" rx="16" ry="5" fill="#fff" opacity="0.35" />
          {[[72, 176], [38, 180], [84, 164]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} a7 4 0 1 0 6 -3 l-6 3 Z`} fill="#3E9E63" />
          ))}
          {[[14, 160], [100, 186], [30, 194], [104, 158]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="9" ry="6" fill="#CFC9BE" stroke="#8C857A" />
          ))}
        </g>

        {/* Hen coop and hens */}
        <g>
          <path d="M120 112 L156 92 L196 112 L160 132 Z" fill="#E8D5AE" />
          <rect x="128" y="70" width="58" height="42" fill="#F6C177" stroke="#B07A45" strokeWidth="1.5" />
          <path d="M120 72 L157 44 L194 72 Z" fill="#7B5CF0" stroke="#5B3FD0" strokeWidth="1.5" />
          <rect x="148" y="88" width="18" height="24" rx="2" fill="#6B4226" />
          {eggReady ? <ellipse cx="157" cy="104" rx="4.5" ry="6" fill="#FFF8EC" stroke="#E0C9A0" data-testid="farm-egg" className="animate-pulse" /> : null}
          {(night ? [] : [[116, 128], [200, 126], [150, 140]]).map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})${i === 1 ? " scale(-1 1)" : ""}`}>
              <g className={chickensFedToday ? "animate-bob" : ""}>
                <ellipse rx="9" ry="7" fill="#FFFFFF" stroke="#E5E5E5" />
                <circle cx="-8" cy="-7" r="4.5" fill="#FFFFFF" />
                <path d="M-9 -12 l1.2 -3 l2 3 Z" fill="#E2483D" />
                <path d="M-12.5 -7 l-3.5 1 l3.5 1.2 Z" fill="#FFB347" />
                <circle cx="-8" cy="-8" r="0.9" fill="#333" />
                <path d="M8 -2 l6 -5 v7 Z" fill="#F2F2F2" />
              </g>
            </g>
          ))}
          {chickensFedToday && !night ? [[130, 146], [138, 150], [166, 148], [174, 152]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.4" fill="#E0A800" />) : null}
        </g>

        {/* Paths: from the house to the field, and from the gate out of the farm */}
        <path d="M512 150 C 496 172, 486 186, 470 200" stroke="#E9D3A6" strokeWidth="16" strokeLinecap="round" fill="none" />
        <path d={`M${gate.x} ${gate.y + 2} C ${gate.x - 10} ${gate.y + 50}, ${gate.x - 30} ${gate.y + 100}, ${gate.x - 40} ${FARM_H}`} stroke="#E9D3A6" strokeWidth="16" fill="none" />

        {/* Farm house */}
        <g>
          <path d="M460 130 L530 96 L600 130 L530 164 Z" fill="#000" opacity="0.1" />
          <path d="M470 120 L530 150 V96 L470 66 Z" fill="#F3DFC1" stroke="#C99A2E" strokeWidth="1.2" />
          <path d="M530 150 L592 120 V66 L530 96 Z" fill="#FFF1DC" stroke="#C99A2E" strokeWidth="1.2" />
          <path d="M462 70 L524 22 L538 30 L534 100 Z" fill="#B83F33" />
          <path d="M524 22 L600 64 L534 100 L538 30 Z" fill="#D9684C" stroke="#A9473A" strokeWidth="1.2" />
          <rect x="572" y="24" width="10" height="26" fill="#B9825C" />
          {!night ? (
            <g className="animate-bob" opacity="0.75">
              <circle cx="577" cy="16" r="5" fill="#FFFFFF" />
              <circle cx="584" cy="7" r="4" fill="#FFFFFF" />
            </g>
          ) : null}
          <path d="M494 136 V108 L512 117 V145 Z" fill="#B07A45" stroke="#8A5A3B" />
          <circle cx="508" cy="128" r="1.4" fill="#FFD166" />
          {[[546, 108], [570, 96]].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y} l14 -7 v14 l-14 7 Z`} fill={night ? "#FFE38A" : "#9EDBFA"} stroke="#C99A2E" />
          ))}
          <path d="M476 96 l10 5 v12 l-10 -5 Z" fill={night ? "#FFE38A" : "#9EDBFA"} stroke="#C99A2E" />
          <rect x="480" y="128" width="10" height="7" rx="2" fill="#F28CA5" />
        </g>

        {/* Kennel */}
        <g>
          <path d="M30 352 L70 332 L110 352 L70 372 Z" fill="#000" opacity="0.1" />
          <path d="M36 348 V318 L70 302 V332 Z" fill="#E0A060" stroke="#B07A45" />
          <path d="M70 332 V302 L102 318 V348 Z" fill="#F0B878" stroke="#B07A45" />
          <path d="M30 322 L68 290 L72 304 L36 320 Z" fill="#B82E38" />
          <path d="M68 290 L108 320 L72 304 Z" fill="#C8323C" stroke="#9A2630" />
          <path d="M80 344 v-14 a7 7 0 0 1 14 7 v14 Z" fill="#6B4226" />
          <text x="86" y="318" textAnchor="middle" fontSize="8" fontWeight="800" fill="#6B4226">
            بندق
          </text>
        </g>
        <g transform="translate(160 378)">
          <ellipse cx="0" cy="4" rx="16" ry="5" fill="#000" opacity="0.12" />
          <path d="M-14 -4 H14 L10 5 H-10 Z" fill="#2F80ED" />
          {eating ? <ellipse cx="0" cy="-4" rx="12" ry="3.5" fill="#B07A45" /> : null}
        </g>
        {/* بندق: at his bowl while eating, otherwise in front of the kennel. Asleep at night. */}
        <g transform={eating ? "translate(48 26)" : "translate(0 0)"} style={{ transition: "transform 0.6s ease-out" }} data-dog={eating ? "eating" : night ? "sleeping" : "awake"}>
          <g transform="translate(112 352) scale(1.3)">
            <ellipse cx="0" cy="8" rx="18" ry="3" fill="#000" opacity="0.12" />
            <g className={night ? "" : "animate-wag"} style={{ transformBox: "fill-box", transformOrigin: "0% 100%" }}>
              <path d="M14 -6 Q24 -14 22 -22" stroke="#C88A4A" strokeWidth="4" fill="none" strokeLinecap="round" />
            </g>
            <ellipse cx="2" cy="-4" rx="16" ry="10" fill="#E0A060" />
            {night ? (
              <>
                <circle cx="-14" cy="-6" r="9" fill="#E0A060" />
                <path d="M-20 -14 Q-24 -4 -18 0" fill="#B9733A" />
                <text x="-6" y="-22" fontSize="9" fill="#FFF8EC">
                  ز ز
                </text>
              </>
            ) : (
              <>
                <rect x="-10" y="0" width="5" height="9" rx="2" fill="#C88A4A" />
                <rect x="8" y="0" width="5" height="9" rx="2" fill="#C88A4A" />
                <circle cx="-15" cy="-14" r="9" fill="#E0A060" />
                <path d="M-22 -22 Q-28 -12 -21 -8" fill="#B9733A" />
                <path d="M-9 -22 Q-4 -14 -9 -9" fill="#B9733A" />
                <circle cx="-17" cy="-15" r="1.3" fill="#3A2A1E" />
                <circle cx="-12" cy="-15" r="1.3" fill="#3A2A1E" />
                <ellipse cx="-15" cy="-10" rx="2.4" ry="1.6" fill="#3A2A1E" />
                <rect x="-21" y="-6" width="12" height="2.5" rx="1" fill="#2F80ED" />
              </>
            )}
            {dogFedToday && !night ? <path d="M-2 -34 c-3 -4 -9 -1 -5 4 l5 4 l5 -4 c4 -5 -2 -8 -5 -4 Z" fill="#F28CA5" className="animate-bob" /> : null}
          </g>
        </g>

        {projects}

        {/* Back fence, the field, the beds (back to front), then the front fence with its gate */}
        {rails(backA, "ba")}
        {rails(backB, "bb")}
        {[...backA, ...backB].map((p, i) => post(p, `b${i}`))}
        <path d={`M${corners[0].x} ${corners[0].y} L${corners[1].x} ${corners[1].y} L${corners[2].x} ${corners[2].y} L${corners[3].x} ${corners[3].y} Z`} fill="#86C76A" opacity="0.7" />
        {beds}
        {rails(right, "r")}
        {frontSegs.map((seg, k) => rails(seg, `f${k}`))}
        {[...right, ...front.filter((_, i) => i !== 5)].map((p, i) => post(p, `f${i}`))}

        {night ? <rect width={FARM_W} height={FARM_H} fill="#1D2B5A" opacity="0.35" pointerEvents="none" /> : null}
      </svg>

      {/* The learning tree grows with the child's level, behind the field. */}
      <div className="pointer-events-none absolute" style={{ left: pct(500, FARM_W), top: pct(318, FARM_H), width: pct(136, FARM_W), height: pct(138, FARM_H) }}>
        <GrowthStage level={level} className="h-full w-full" label={levelLabel} />
      </div>
      {/* Nabta waits by the farm house door. */}
      <div className="pointer-events-none absolute" style={{ left: pct(482, FARM_W), top: pct(132, FARM_H), width: pct(40, FARM_W), height: pct(46, FARM_H) }}>
        <Nabta mood={night ? "sleeping" : "welcoming"} className="h-full w-full" />
      </div>

      {(Object.keys(SPOTS) as FarmSpot[]).map((spot) => {
        const s = SPOTS[spot];
        return (
          <button
            key={spot}
            type="button"
            onClick={() => onSpot(spot)}
            aria-label={spot === "coop" && eggReady ? labels.egg : labels[spot]}
            data-testid={`farm-${spot}`}
            className="absolute rounded-2xl outline-offset-2 transition hover:bg-white/15 focus-visible:outline-4 focus-visible:outline-sun active:scale-95"
            style={{ left: pct(s.x, FARM_W), top: pct(s.y, FARM_H), width: pct(s.w, FARM_W), height: pct(s.h, FARM_H) }}
          />
        );
      })}

      {bubble ? (
        <p
          key={bubble.id}
          className="pointer-events-none absolute z-10 max-w-[40%] -translate-x-1/2 -translate-y-full animate-toast-in rounded-2xl bg-white px-3 py-1.5 text-center text-xs font-extrabold text-leaf-deep shadow-[var(--shadow-soft)] sm:text-sm"
          style={{ left: pct(Math.min(FARM_W - 130, Math.max(130, SPOTS[bubble.spot].x + SPOTS[bubble.spot].w / 2)), FARM_W), top: pct(SPOTS[bubble.spot].y + 6, FARM_H) }}
          aria-hidden
          data-testid="farm-bubble"
        >
          {bubble.text}
        </p>
      ) : null}
    </div>
  );
}

/** One bed: raised soil (or grass with a little sign while still locked), with its plant on top. */
export function Bed({
  slot,
  locked,
  selected,
  target,
  children,
  label,
  state,
  onActivate,
}: {
  slot: number;
  locked: boolean;
  selected: boolean;
  target: boolean;
  children?: ReactNode;
  label: string;
  state?: string;
  onActivate: () => void;
}) {
  const { x, y } = tileAt(slot);
  const a = TILE_A - 3;
  const b = TILE_B - 1.5;
  const top = `M${x} ${y - b} L${x + a} ${y} L${x} ${y + b} L${x - a} ${y} Z`;
  const depth = 7;
  return (
    <g
      className="plot"
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected}
      data-testid={`slot-${slot}`}
      data-state={state}
      onClick={onActivate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate();
        }
      }}
    >
      {locked ? (
        <g>
          <path d={top} fill="#7CC463" stroke="#5FA84E" strokeWidth="1" />
          <path d={`M${x - 2} ${y + 4} V${y - 14}`} stroke="#8A5A3B" strokeWidth="2" />
          <rect x={x - 9} y={y - 22} width="18" height="11" rx="2" fill="#FFF1DC" stroke="#B07A45" />
          <path d={`M${x - 3} ${y - 16} h6 v4 h-6 Z M${x - 2} ${y - 16} v-2 a2 2 0 0 1 4 0 v2`} fill="none" stroke="#6B4226" strokeWidth="1" />
        </g>
      ) : (
        <g>
          <path d={`M${x - a} ${y} L${x} ${y + b} L${x} ${y + b + depth} L${x - a} ${y + depth} Z`} fill="#6B4226" />
          <path d={`M${x + a} ${y} L${x} ${y + b} L${x} ${y + b + depth} L${x + a} ${y + depth} Z`} fill="#5A361E" />
          <path d={top} fill={selected ? "#B98455" : "#8E5B36"} />
          {/* Furrows along the bed */}
          {[-1, 0, 1].map((k) => {
            const sx = Math.round(x - a / 2 + (k * a) / 3);
            const sy = Math.round(y - b / 2 - (k * b) / 3);
            return <path key={k} d={`M${sx} ${sy} l${Math.round(a * 0.9)} ${Math.round(b * 0.9)}`} stroke="#6E4428" strokeWidth="2" strokeLinecap="round" opacity="0.75" transform={`translate(${Math.round(-a * 0.2)} ${Math.round(b * 0.2)})`} />;
          })}
        </g>
      )}
      <path d={top} fill="none" className="plot-ring" strokeWidth="3" />
      {selected ? <path d={top} fill="none" stroke="#FFD166" strokeWidth="4" /> : null}
      {target ? <path d={top} fill="none" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="6 4" className="animate-pulse" /> : null}
      {children}
    </g>
  );
}

/** Rain from a small cloud over one bed, while that bed's plant drinks and grows. */
export function BedRain({ slot, night }: { slot: number; night: boolean }) {
  const { x, y } = tileAt(slot);
  const cloud = night ? "#C9D3F0" : "#FFFFFF";
  return (
    <g pointerEvents="none" data-bed-rain={slot}>
      {[-14, -4, 6, 16].map((dx, i) => (
        <path key={dx} d={`M${x + dx} ${y - 64} v7`} stroke={night ? "#A9D8F7" : "#3AA0E0"} strokeWidth="2" strokeLinecap="round" className="animate-bed-rain" style={{ animationDelay: `${i * 0.22}s` }} />
      ))}
      <g transform={`translate(${x} ${y - 72})`}>
        <ellipse cx="0" cy="0" rx="24" ry="9" fill={cloud} stroke="#9CCFEF" />
        <circle cx="-9" cy="-5" r="8" fill={cloud} />
        <circle cx="6" cy="-7" r="10" fill={cloud} />
      </g>
    </g>
  );
}
