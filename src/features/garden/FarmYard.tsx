"use client";
import type { ReactNode } from "react";
import { Bird, Butterfly, Cloud } from "@/components/illustrations/Nature";
import { GrowthStage } from "@/components/illustrations/GrowthStage";
import { Nabta } from "@/components/illustrations/Nabta";

export type FarmSpot = "dog" | "bowl" | "coop" | "house";
export type FarmBubble = { spot: FarmSpot; text: string; id: number } | null;

/** Hotspots in viewBox units (400 x 220). The scene keeps its aspect ratio, so % positions line up. */
const SPOTS: Record<FarmSpot, { x: number; y: number; w: number; h: number }> = {
  dog: { x: 62, y: 138, w: 58, h: 56 },
  bowl: { x: 14, y: 174, w: 52, h: 44 },
  coop: { x: 246, y: 112, w: 58, h: 58 },
  house: { x: 300, y: 50, w: 92, h: 92 },
};
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/**
 * The farmyard above the plots: a fence with a gate, a path to the farm house, بندق the dog with his
 * bowl and kennel, a chicken coop, the learning tree in the middle and the finished projects of good.
 * Every animal and building can be tapped (or reached with Tab); animals never go hungry or sad.
 * Places and animals only, no people.
 */
export function FarmYard({
  night,
  ground,
  level,
  levelLabel,
  bloomed,
  trees,
  dogFedToday,
  chickensFedToday,
  eggReady,
  eating,
  bubble,
  labels,
  projects,
  onSpot,
}: {
  night: boolean;
  ground: [string, string];
  level: number;
  levelLabel: string;
  bloomed: number;
  trees: number;
  dogFedToday: boolean;
  chickensFedToday: boolean;
  eggReady: boolean;
  /** The dog is at his bowl, eating (a few seconds after being fed). */
  eating: boolean;
  bubble: FarmBubble;
  labels: Record<FarmSpot | "egg", string>;
  projects: ReactNode;
  onSpot: (s: FarmSpot) => void;
}) {
  const [grassA, grassB] = ground;
  return (
    <div className="relative aspect-[400/220] w-full" data-testid="farm-yard" data-night={night ? "1" : "0"}>
      <svg viewBox="0 0 400 220" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="farm-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? "#1D2B5A" : "#9EDBFA"} />
            <stop offset="1" stopColor={night ? "#4B5FA8" : "#E5F5FF"} />
          </linearGradient>
        </defs>
        <rect width="400" height="220" fill="url(#farm-sky)" />
        {night ? (
          <>
            {[[60, 20], [140, 40], [220, 16], [250, 50], [180, 70], [110, 64]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1.6" fill="#FFF8D6" className="animate-twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
            ))}
            <path d="M40 22 a 15 15 0 1 0 13 22 a 11 11 0 1 1 -13 -22 Z" fill="#FFF3C4" />
          </>
        ) : (
          <>
            <circle cx="40" cy="32" r="18" fill="#FFD166" />
            <g className="animate-drift" style={{ animationDuration: "90s" }}>
              <Cloud x={120} y={22} scale={0.45} />
            </g>
            {([[90, 70, "#A78BFA"], [170, 60, "#74C9F4"], [230, 80, "#FF9F68"]] as const).slice(0, Math.min(3, bloomed)).map(([x, y, c], i) => (
              <g key={i} className="animate-bob" style={{ animationDelay: `${i * 0.7}s` }}>
                <Butterfly x={x} y={y} color={c} scale={0.6} />
              </g>
            ))}
            {[[150, 30], [210, 44]].slice(0, Math.min(2, trees)).map(([x, y], i) => (
              <Bird key={i} x={x} y={y} scale={0.5} />
            ))}
          </>
        )}
        {/* Hills and the yard */}
        <path d="M0 112 C 60 86, 130 96, 190 108 S 320 84, 400 104 V220 H0 Z" fill={grassB} opacity="0.55" />
        <path d="M0 124 C 80 112, 160 128, 240 118 S 360 112, 400 122 V220 H0 Z" fill={grassA} />
        {/* Back fence */}
        <g stroke="#B07A45" strokeWidth="2">
          <path d="M0 122 H120 M0 130 H120" />
          {[6, 30, 54, 78, 102].map((x) => (
            <rect key={x} x={x - 2} y="114" width="4" height="22" rx="1" fill="#D9A066" stroke="none" />
          ))}
        </g>
        {projects}
        {/* Path from the house door to the gate */}
        <path d="M346 140 C 344 168, 318 186, 322 220 H352 C 352 190, 372 166, 360 140 Z" fill="#EAD3A8" />
        {[[350, 152], [340, 174], [336, 198]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="4" ry="2" fill="#D6BB8A" />
        ))}
        {/* Farm house */}
        <g>
          <rect x="384" y="58" width="9" height="20" fill="#B9825C" />
          {!night ? (
            <g className="animate-bob" opacity="0.7">
              <circle cx="389" cy="50" r="4" fill="#FFFFFF" />
              <circle cx="394" cy="42" r="3" fill="#FFFFFF" />
            </g>
          ) : null}
          <rect x="312" y="86" width="74" height="54" rx="2" fill="#FFF1DC" stroke="#C99A2E" strokeWidth="1.5" />
          <path d="M304 88 L349 54 L394 88 Z" fill="#D9684C" stroke="#A9473A" strokeWidth="1.5" />
          <rect x="342" y="110" width="16" height="30" rx="2" fill="#B07A45" />
          <circle cx="354" cy="126" r="1.4" fill="#FFD166" />
          {[318, 366].map((x) => (
            <g key={x}>
              <rect x={x} y="98" width="14" height="13" rx="1" fill={night ? "#FFE38A" : "#9EDBFA"} stroke="#C99A2E" />
              <path d={`M${x + 7} 98 V111 M${x} 104.5 H${x + 14}`} stroke="#C99A2E" strokeWidth="1" />
            </g>
          ))}
          <rect x="314" y="132" width="10" height="8" rx="2" fill="#F28CA5" />
          <rect x="374" y="132" width="10" height="8" rx="2" fill="#FFD166" />
        </g>
        {/* Kennel */}
        <g>
          <rect x="12" y="140" width="44" height="34" fill="#E0A060" stroke="#B07A45" strokeWidth="1.5" />
          <path d="M6 142 L34 118 L62 142 Z" fill="#C8323C" stroke="#9A2630" strokeWidth="1.5" />
          <path d="M25 174 V158 a 9 9 0 0 1 18 0 V174 Z" fill="#6B4226" />
          <text x="34" y="137" textAnchor="middle" fontSize="7" fontWeight="800" fill="#FFF8EC">
            بندق
          </text>
        </g>
        {/* بندق the dog: at his bowl while eating, otherwise beside the kennel. Asleep at night. */}
        <g transform={eating ? "translate(-38 10)" : "translate(0 0)"} style={{ transition: "transform 0.6s ease-out" }} data-dog={eating ? "eating" : night ? "sleeping" : "awake"}>
          <g transform="translate(90 178)">
            <ellipse cx="0" cy="8" rx="20" ry="3" fill="#000" opacity="0.12" />
            <g className={night ? "" : "animate-wag"} style={{ transformBox: "fill-box", transformOrigin: "0% 100%" }}>
              <path d="M14 -6 Q24 -14 22 -22" stroke="#C88A4A" strokeWidth="4" fill="none" strokeLinecap="round" />
            </g>
            <ellipse cx="2" cy="-4" rx="16" ry="10" fill="#E0A060" />
            {night ? (
              <>
                <circle cx="-14" cy="-6" r="9" fill="#E0A060" />
                <path d="M-20 -14 Q-24 -4 -18 0" fill="#B9733A" />
                <text x="-6" y="-22" fontSize="9" fill="#FFF8EC">ز ز</text>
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
          </g>
          {dogFedToday && !night ? (
            <path d="M74 146 c-3 -4 -9 -1 -5 4 l5 4 l5 -4 c4 -5 -2 -8 -5 -4 Z" fill="#F28CA5" className="animate-bob" />
          ) : null}
        </g>
        {/* Bowl */}
        <g transform="translate(40 194)">
          <ellipse cx="0" cy="4" rx="15" ry="3" fill="#000" opacity="0.1" />
          <path d="M-13 -4 H13 L10 4 H-10 Z" fill="#2F80ED" />
          {eating ? <ellipse cx="0" cy="-4" rx="11" ry="3" fill="#B07A45" /> : null}
        </g>
        {/* Chicken coop and two hens */}
        <g>
          <rect x="252" y="128" width="44" height="34" fill="#F6C177" stroke="#B07A45" strokeWidth="1.5" />
          <path d="M246 130 L274 110 L302 130 Z" fill="#7B5CF0" stroke="#5B3FD0" strokeWidth="1.5" />
          <rect x="266" y="142" width="16" height="20" rx="2" fill="#6B4226" />
          <path d="M262 162 L256 178 M286 162 L292 178" stroke="#B07A45" strokeWidth="2" />
          {eggReady ? (
            <ellipse cx="274" cy="156" rx="4" ry="5" fill="#FFF8EC" stroke="#E0C9A0" data-testid="farm-egg" className="animate-pulse" />
          ) : null}
          {(night ? [] : [[250, 192], [296, 196]]).map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})${i ? " scale(-1 1)" : ""}`}>
              <g className={chickensFedToday ? "animate-bob" : ""}>
                <ellipse cx="0" cy="0" rx="8" ry="6" fill="#FFFFFF" stroke="#E5E5E5" />
                <circle cx="-7" cy="-6" r="4" fill="#FFFFFF" />
                <path d="M-8 -10 l1 -3 l2 3 Z" fill="#E2483D" />
                <path d="M-11 -6 l-3 1 l3 1 Z" fill="#FFB347" />
                <circle cx="-7" cy="-7" r="0.8" fill="#333" />
                <path d="M7 -2 l5 -4 l0 6 Z" fill="#F2F2F2" />
              </g>
            </g>
          ))}
          {chickensFedToday && !night
            ? [[262, 204], [268, 207], [282, 205], [288, 208]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.2" fill="#E0A800" />)
            : null}
        </g>
        {/* Front fence with an open gate onto the path */}
        <g>
          <path d="M0 202 H316 M358 202 H400 M0 211 H316 M358 211 H400" stroke="#B07A45" strokeWidth="2.5" />
          {[4, 28, 52, 76, 100, 124, 148, 172, 196, 220, 244, 268, 292, 314, 360, 384].map((x) => (
            <path key={x} d={`M${x - 3} 218 V198 L${x} 194 L${x + 3} 198 V218 Z`} fill="#D9A066" stroke="#B07A45" strokeWidth="0.8" />
          ))}
          <path d="M316 198 L330 192 V214 L316 218 Z" fill="#D9A066" stroke="#B07A45" strokeWidth="0.8" />
        </g>
      </svg>

      {/* The learning tree grows with the child's level, in the middle of the yard. */}
      <div className="pointer-events-none absolute bottom-[9%] left-1/2 h-[60%] -translate-x-1/2" style={{ aspectRatio: "160 / 140" }}>
        <GrowthStage level={level} className="h-full w-full" label={levelLabel} />
      </div>

      {/* Nabta waits by the door of the farm house. */}
      <div className="pointer-events-none absolute" style={{ left: pct(362, 400), top: pct(140, 220), width: pct(36, 400), height: pct(44, 220) }}>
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
            style={{ left: pct(s.x, 400), top: pct(s.y, 220), width: pct(s.w, 400), height: pct(s.h, 220) }}
          />
        );
      })}

      {bubble ? (
        <p
          key={bubble.id}
          className="pointer-events-none absolute z-10 max-w-[45%] -translate-x-1/2 -translate-y-full animate-toast-in rounded-2xl bg-white px-3 py-1.5 text-center text-xs font-extrabold text-leaf-deep shadow-[var(--shadow-soft)] sm:text-sm"
          style={{ left: pct(SPOTS[bubble.spot].x + SPOTS[bubble.spot].w / 2, 400), top: pct(SPOTS[bubble.spot].y, 220) }}
          aria-hidden
          data-testid="farm-bubble"
        >
          {bubble.text}
        </p>
      ) : null}
    </div>
  );
}
