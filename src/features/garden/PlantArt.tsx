import type { GardenItemDef } from "@/config/garden";

/**
 * Stage-by-stage plant drawings for the farm (box 100 x 120, the plant stands on (50, 112)).
 * Each plant grows the way the real one does: a palm goes from a date stone to a blade, a fan of
 * leaves, an offshoot, a short trunk and a tall date palm with hanging bunches; a vine climbs its
 * trellis; fruit is green while it ripens and coloured when it is ready to pick.
 */
export type FruitLook = "none" | "unripe" | "ripe";

const BX = 50;
const BY = 112;
const r1 = (n: number) => Math.round(n * 10) / 10;

export function PlantArt({ def, stage, fruit }: { def: GardenItemDef; stage: number; fruit: FruitLook }) {
  const growth = def.growth ?? 1;
  const s = Math.min(stage, growth);
  if (s === 0) return <Seeds palm={def.kind === "palm"} />;
  if (def.kind === "flower") return <FlowerPlant stage={s} growth={growth} color={def.color ?? "#FF9F68"} />;
  if (def.kind === "palm") return <Palm stage={s} growth={growth} fruit={fruit} />;
  if (s === 1) return <Sprout />;
  if (def.kind === "grape") return <Vine stage={s} growth={growth} fruit={fruit} />;
  // Fruit trees: a sapling, then a young tree that fills out, then the grown tree.
  if (s === 2) return <Sapling kind={def.kind} />;
  const size = s >= growth ? 1 : 0.5 + (0.35 * (s - 2)) / Math.max(1, growth - 3);
  const blossom = s === growth - 1 && (def.kind === "pomegranate" || def.kind === "apple");
  return (
    <g transform={`translate(${BX} ${BY}) scale(${r1(size)}) translate(${-BX} ${-BY})`}>
      <FruitTree kind={def.kind} fruit={s >= growth ? fruit : "none"} blossom={blossom} />
    </g>
  );
}

function Seeds({ palm }: { palm: boolean }) {
  return (
    <g>
      <ellipse cx={BX} cy={BY - 2} rx="16" ry="5" fill="#7A4E30" />
      {palm ? (
        <ellipse cx={BX} cy={BY - 5} rx="5" ry="2.6" fill="#B5793F" stroke="#5E3B24" strokeWidth="0.8" />
      ) : (
        [-7, 0, 7].map((dx) => <ellipse key={dx} cx={BX + dx} cy={BY - 4 + (dx ? 1 : 0)} rx="2.4" ry="1.6" fill="#E8C27A" stroke="#5E3B24" strokeWidth="0.6" />)
      )}
    </g>
  );
}

function Sprout() {
  return (
    <g>
      <ellipse cx={BX} cy={BY - 1} rx="10" ry="3" fill="#7A4E30" />
      <path d={`M${BX} ${BY - 2} V${BY - 16}`} stroke="#2E8B57" strokeWidth="2" strokeLinecap="round" />
      <path d={`M${BX} ${BY - 14} C ${BX - 6} ${BY - 22}, ${BX - 12} ${BY - 18}, ${BX - 12} ${BY - 18} C ${BX - 8} ${BY - 12}, ${BX - 3} ${BY - 12}, ${BX} ${BY - 14} Z`} fill="#4FBF7A" />
      <path d={`M${BX} ${BY - 14} C ${BX + 6} ${BY - 22}, ${BX + 12} ${BY - 18}, ${BX + 12} ${BY - 18} C ${BX + 8} ${BY - 12}, ${BX + 3} ${BY - 12}, ${BX} ${BY - 14} Z`} fill="#7FD1A6" />
    </g>
  );
}

function FlowerPlant({ stage, growth, color }: { stage: number; growth: number; color: string }) {
  const h = stage >= growth ? 30 : stage === 1 ? 12 : 24;
  return (
    <g>
      <path d={`M${BX} ${BY - 1} C ${BX - 1} ${BY - h / 2}, ${BX + 1} ${BY - h + 6}, ${BX} ${BY - h}`} stroke="#2E8B57" strokeWidth="2" fill="none" />
      <path d={`M${BX} ${BY - 8} C ${BX - 8} ${BY - 14}, ${BX - 13} ${BY - 10}, ${BX - 13} ${BY - 10} C ${BX - 8} ${BY - 5}, ${BX - 3} ${BY - 5}, ${BX} ${BY - 8} Z`} fill="#4FBF7A" />
      <path d={`M${BX} ${BY - 12} C ${BX + 8} ${BY - 18}, ${BX + 13} ${BY - 14}, ${BX + 13} ${BY - 14} C ${BX + 8} ${BY - 9}, ${BX + 3} ${BY - 9}, ${BX} ${BY - 12} Z`} fill="#3E9E63" />
      {stage >= growth ? (
        <g transform={`translate(${BX} ${BY - h})`}>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="0" cy="-5" rx="3.6" ry="5.5" fill={color} stroke="#00000022" strokeWidth="0.5" transform={`rotate(${a})`} />
          ))}
          <circle r="3" fill="#FFD166" stroke="#C99A2E" strokeWidth="0.6" />
        </g>
      ) : stage > 1 ? (
        <path d={`M${BX} ${BY - h} c -4 -2, -4 -9, 0 -11 c 4 2, 4 9, 0 11 Z`} fill={color} stroke="#2E8B57" strokeWidth="1" />
      ) : null}
    </g>
  );
}

/** One palm frond: a drooping feathered leaf with a serrated edge and a darker midrib. */
function Frond({ x, y, angle, len, color }: { x: number; y: number; angle: number; len: number; color: string }) {
  const n = 10;
  const droop = len * 0.32;
  const at = (t: number) => ({ x: len * t, y: droop * t * t });
  const upper: string[] = [];
  const lower: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = at(t);
    // Normal of the midrib (derivative of (len t, droop t²)).
    const dx = len;
    const dy = 2 * droop * t;
    const m = Math.hypot(dx, dy);
    const nx = -dy / m;
    const ny = dx / m;
    const w = len * 0.17 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (i % 2 ? 1 : 0.55);
    upper.push(`${r1(p.x - nx * w)} ${r1(p.y - ny * w)}`);
    lower.unshift(`${r1(p.x + nx * w * 0.8)} ${r1(p.y + ny * w * 0.8)}`);
  }
  const mid = at(0.5);
  const end = at(1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})${angle < -90 ? " scale(1 -1)" : ""}`}>
      <path d={`M0 0 L${upper.join(" L")} L${lower.join(" L")} Z`} fill={color} />
      <path d={`M0 0 Q ${r1(mid.x)} ${r1(mid.y * 0.5)} ${r1(end.x)} ${r1(end.y)}`} stroke="#1F6B40" strokeWidth="1.1" fill="none" />
    </g>
  );
}

function DateBunch({ x, y, look }: { x: number; y: number; look: FruitLook }) {
  const c = look === "ripe" ? "#A5552B" : "#C9B84A";
  const pts = [[0, 0], [-3, 3], [3, 3], [-4, 7], [0, 6], [4, 7], [-2, 10], [2, 10], [0, 13]];
  return (
    <g>
      <path d={`M${x} ${y - 6} V${y}`} stroke="#C9A04A" strokeWidth="1.5" />
      {pts.map(([dx, dy], i) => (
        <ellipse key={i} cx={x + dx} cy={y + dy} rx="1.8" ry="2.4" fill={c} stroke="#5E3B24" strokeWidth="0.4" />
      ))}
    </g>
  );
}

function Palm({ stage, growth, fruit }: { stage: number; growth: number; fruit: FruitLook }) {
  // 1 blade, 2 fan of leaves, 3 offshoot, 4 short trunk, 5 young palm, 6 tall date palm.
  const trunk = stage >= growth ? 64 : stage === growth - 1 ? 38 : stage === growth - 2 ? 16 : 0;
  const top = BY - trunk;
  const fronds = stage <= 1 ? 1 : stage === 2 ? 3 : stage === 3 ? 6 : stage === growth ? 12 : 9;
  const len = stage <= 1 ? 14 : stage === 2 ? 20 : stage === 3 ? 26 : stage === growth ? 40 : 34;
  const angles = Array.from({ length: fronds }, (_, i) => (fronds === 1 ? -80 : -170 + (160 * i) / (fronds - 1)));
  return (
    <g>
      {trunk ? (
        <g>
          <path d={`M${BX - 6} ${BY} L${BX - 4} ${top} L${BX + 4} ${top} L${BX + 6} ${BY} Z`} fill="#A0703F" />
          {Array.from({ length: Math.floor(trunk / 6) }, (_, i) => {
            const y = BY - 3 - i * 6;
            return <path key={i} d={`M${BX - 5} ${y} L${BX} ${y - 3} L${BX + 5} ${y}`} stroke="#6B4A2E" strokeWidth="1" fill="none" />;
          })}
        </g>
      ) : (
        <ellipse cx={BX} cy={BY - 2} rx={stage >= 3 ? 7 : 4} ry="3" fill="#8A6A3B" />
      )}
      {angles.map((a, i) => (
        <Frond key={i} x={BX} y={top - (trunk ? 2 : 3)} angle={a} len={len} color={i % 2 ? "#2E8B57" : "#3FA56A"} />
      ))}
      {stage >= growth && fruit !== "none" ? (
        <g>
          <DateBunch x={BX - 9} y={top + 6} look={fruit} />
          <DateBunch x={BX + 9} y={top + 6} look={fruit} />
          <DateBunch x={BX} y={top + 9} look={fruit} />
        </g>
      ) : null}
    </g>
  );
}

function Sapling({ kind }: { kind: string }) {
  const leaf = kind === "olive" ? "#8FAF7E" : kind === "pomegranate" ? "#2F8F5A" : "#4FB37A";
  return (
    <g>
      <ellipse cx={BX} cy={BY - 1} rx="10" ry="3" fill="#7A4E30" />
      <path d={`M${BX} ${BY - 1} C ${BX - 1} ${BY - 14}, ${BX + 1} ${BY - 24}, ${BX} ${BY - 34}`} stroke="#7A5232" strokeWidth="2.5" fill="none" />
      {[[-1, 10], [1, 17], [-1, 24], [1, 30], [0, 35]].map(([d, h], i) => (
        <ellipse key={i} cx={BX + d * 6} cy={BY - h} rx={kind === "olive" ? 5 : 6} ry={kind === "olive" ? 2 : 3.4} fill={i % 2 ? leaf : "#3E9E63"} transform={`rotate(${d * -25 || -90} ${BX + d * 6} ${BY - h})`} />
      ))}
    </g>
  );
}

const TREE: Record<string, { leaf: string; leaf2: string; trunk: string; ripe: string; unripe: string; r: number }> = {
  fig: { leaf: "#3E9E63", leaf2: "#5BBF7F", trunk: "#9A8F86", ripe: "#6B3A78", unripe: "#9CC56A", r: 4.2 },
  olive: { leaf: "#7E9A6C", leaf2: "#A9BF98", trunk: "#7C6A58", ripe: "#2F3320", unripe: "#9CB44E", r: 2.2 },
  pomegranate: { leaf: "#24804F", leaf2: "#3FA56A", trunk: "#7A5232", ripe: "#C8323C", unripe: "#C9C26A", r: 4.4 },
  apple: { leaf: "#2F9A5E", leaf2: "#56BC7E", trunk: "#7A5232", ripe: "#E2483D", unripe: "#A9CF5A", r: 4 },
};
const CANOPY: [number, number, number][] = [
  [0, -60, 22], [-18, -50, 15], [18, -50, 16], [-10, -72, 14], [12, -72, 14], [0, -44, 14], [-24, -62, 10], [24, -62, 11],
];
const FRUIT_SPOTS: [number, number][] = [[-14, -48], [10, -46], [-4, -58], [18, -60], [-20, -62], [4, -72], [-10, -38], [14, -36]];

function FruitTree({ kind, fruit, blossom }: { kind: string; fruit: FruitLook; blossom: boolean }) {
  const t = TREE[kind] ?? TREE.apple;
  const olive = kind === "olive";
  return (
    <g>
      <ellipse cx={BX} cy={BY} rx="20" ry="4" fill="#000" opacity="0.12" />
      {olive ? (
        <path d={`M${BX - 7} ${BY} C ${BX - 2} ${BY - 14}, ${BX - 10} ${BY - 26}, ${BX - 3} ${BY - 40} L${BX + 4} ${BY - 40} C ${BX} ${BY - 28}, ${BX + 8} ${BY - 14}, ${BX + 7} ${BY} Z`} fill={t.trunk} />
      ) : (
        <path d={`M${BX - 5} ${BY} L${BX - 3} ${BY - 40} L${BX + 3} ${BY - 40} L${BX + 5} ${BY} Z`} fill={t.trunk} />
      )}
      <path d={`M${BX - 2} ${BY - 36} L${BX - 14} ${BY - 50} M${BX + 2} ${BY - 36} L${BX + 14} ${BY - 52}`} stroke={t.trunk} strokeWidth="3" strokeLinecap="round" />
      <g className="animate-sway" style={{ transformOrigin: `${BX}px ${BY}px`, transformBox: "view-box" }}>
        {CANOPY.map(([dx, dy, r], i) => (
          <circle key={i} cx={BX + dx} cy={BY + dy} r={r} fill={i % 3 === 1 ? t.leaf2 : t.leaf} />
        ))}
        {/* Leaf texture: olives are silvery and narrow, figs broad and lobed. */}
        {CANOPY.slice(0, 6).map(([dx, dy], i) =>
          olive ? (
            <ellipse key={i} cx={BX + dx + 4} cy={BY + dy - 3} rx="4" ry="1.3" fill="#C9D8BC" opacity="0.8" transform={`rotate(-25 ${BX + dx + 4} ${BY + dy - 3})`} />
          ) : kind === "fig" ? (
            <path key={i} d={`M${BX + dx} ${BY + dy} l-3 -4 l3 1 l0 -5 l3 5 l3 -1 Z`} fill={t.leaf2} opacity="0.9" />
          ) : (
            <path key={i} d={`M${BX + dx - 4} ${BY + dy - 2} q4 -4 8 0`} stroke={t.leaf2} strokeWidth="1.5" fill="none" />
          ),
        )}
        {blossom
          ? FRUIT_SPOTS.slice(0, 6).map(([dx, dy], i) => (
              <circle key={i} cx={BX + dx} cy={BY + dy} r="2.4" fill={kind === "apple" ? "#FFD3E0" : "#F2643A"} stroke="#fff" strokeWidth="0.6" />
            ))
          : null}
        {fruit !== "none"
          ? FRUIT_SPOTS.map(([dx, dy], i) => (
              <g key={i}>
                {kind === "fig" ? (
                  <path d={`M${BX + dx} ${BY + dy - t.r} c ${-t.r} ${t.r}, ${-t.r} ${t.r * 2}, 0 ${t.r * 2} c ${t.r} 0, ${t.r} ${-t.r}, 0 ${-t.r * 2} Z`} fill={fruit === "ripe" ? t.ripe : t.unripe} stroke="#3D2A1E" strokeWidth="0.4" />
                ) : (
                  <circle cx={BX + dx} cy={BY + dy} r={t.r} fill={fruit === "ripe" ? t.ripe : t.unripe} stroke="#3D2A1E" strokeWidth="0.4" />
                )}
                {kind === "pomegranate" ? <path d={`M${BX + dx - 1.6} ${BY + dy - t.r - 1.4} l1.6 1.6 l1.6 -1.6`} stroke="#3D2A1E" strokeWidth="0.7" fill="none" /> : null}
                {kind === "apple" && fruit === "ripe" ? <circle cx={BX + dx - 1.2} cy={BY + dy - 1.2} r="1" fill="#fff" opacity="0.6" /> : null}
              </g>
            ))
          : null}
      </g>
    </g>
  );
}

function Vine({ stage, growth, fruit }: { stage: number; growth: number; fruit: FruitLook }) {
  // A wooden trellis; the vine climbs a post, then spreads along the top wire.
  const spread = stage >= growth ? 1 : stage === growth - 1 ? 0.6 : 0.15;
  const leaves: [number, number][] = [];
  for (let i = 0; i < 12; i++) {
    const x = 18 + i * 6;
    if (x > 18 + 64 * spread) break;
    leaves.push([x, 52 + (i % 2) * 7]);
  }
  return (
    <g>
      <path d={`M16 ${BY} V48 M84 ${BY} V48 M12 50 H88`} stroke="#8A5A3B" strokeWidth="3" strokeLinecap="round" />
      <path d={`M${BX} ${BY} C ${BX - 4} 96, ${BX + 4} 76, ${BX - 2} ${stage >= growth - 1 ? 52 : 80}`} stroke="#6B4A2E" strokeWidth="3" fill="none" />
      {(stage >= growth - 1 ? leaves : [[44, 84], [54, 92], [46, 96]] as [number, number][]).map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} c -5 -1, -6 -7, 0 -8 c 6 1, 5 7, 0 8 Z`} fill={i % 2 ? "#2F8F5A" : "#4FB37A"} />
      ))}
      {stage >= growth && fruit !== "none"
        ? [24, 44, 64, 80].map((x, i) => (
            <g key={i} fill={fruit === "ripe" ? "#6E4CB8" : "#A9CF5A"} stroke="#3D2A5E" strokeWidth="0.4">
              {[[0, 0], [-3, 0], [3, 0], [-1.5, 3.5], [1.5, 3.5], [0, 7]].map(([dx, dy], k) => (
                <circle key={k} cx={x + dx} cy={64 + dy} r="2.3" />
              ))}
            </g>
          ))
        : null}
    </g>
  );
}
