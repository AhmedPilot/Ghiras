import { isPlant, type GardenItemDef } from "@/config/garden";
import { Butterfly, Flower, PalmTree, RoundTree } from "@/components/illustrations/Nature";

/**
 * Small SVG art for a garden item (viewBox 0 0 60 60).
 * - `stage` (plants only): waterings so far. Missing means fully grown.
 * - `packet`: shows a plant as a seed packet, as offered in the palette.
 */
export function GardenItemArt({ def, className, stage, packet }: { def: GardenItemDef; className?: string; stage?: number; packet?: boolean }) {
  let body: React.ReactNode;
  if (packet && isPlant(def)) body = <SeedPacket def={def} />;
  else if (isPlant(def) && stage !== undefined && stage < def.growth) body = <Young def={def} stage={stage} growth={def.growth} />;
  else body = render(def);
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden="true">
      {body}
    </svg>
  );
}

function Soil() {
  return <ellipse cx="30" cy="52" rx="18" ry="5.5" fill="#8A5A3B" />;
}

/** A plant on its way: seed, then sprout, then bud (flowers) or sapling (trees). */
function Young({ def, stage, growth }: { def: GardenItemDef; stage: number; growth: number }) {
  if (stage <= 0) {
    return (
      <g>
        <Soil />
        <ellipse cx="24" cy="49" rx="3.2" ry="2.2" fill="#E8C27A" stroke="#5E3B24" strokeWidth="1.2" />
        <ellipse cx="31" cy="50" rx="3.2" ry="2.2" fill="#E8C27A" stroke="#5E3B24" strokeWidth="1.2" />
        <ellipse cx="37" cy="48.5" rx="3.2" ry="2.2" fill="#E8C27A" stroke="#5E3B24" strokeWidth="1.2" />
      </g>
    );
  }
  if (stage / growth < 0.5) {
    // Sprout: grows a little taller with each watering.
    const h = 10 + stage * 4;
    return (
      <g>
        <Soil />
        <path d={`M30 50 V${50 - h}`} stroke="#1F7F59" strokeWidth="2.5" strokeLinecap="round" />
        <path d={`M30 ${50 - h + 4} C 24 ${44 - h}, 18 ${48 - h}, 18 ${48 - h} C 22 ${54 - h}, 28 ${54 - h}, 30 ${50 - h + 4} Z`} fill="#45AE7C" />
        <path d={`M30 ${50 - h + 4} C 36 ${44 - h}, 42 ${48 - h}, 42 ${48 - h} C 38 ${54 - h}, 32 ${54 - h}, 30 ${50 - h + 4} Z`} fill="#7FD1A6" />
      </g>
    );
  }
  if (def.kind === "flower") {
    // Bud: the flower's own colour shows, closed.
    return (
      <g>
        <Soil />
        <path d="M30 50 C 31 40, 29 30, 30 20" stroke="#1F7F59" strokeWidth="2.5" fill="none" />
        <path d="M30 40 C 36 34, 42 36, 42 36 C 38 42, 32 42, 30 40 Z" fill="#45AE7C" />
        <path d="M30 20 C 24 18, 24 8, 30 4 C 36 8, 36 18, 30 20 Z" fill={def.color ?? "#FF9F68"} stroke="#1F7F59" strokeWidth="1" />
        <path d="M30 20 C 27 17, 26 12, 27 10 M30 20 C 33 17, 34 12, 33 10" stroke="#45AE7C" strokeWidth="2" fill="none" />
      </g>
    );
  }
  if (def.id === "palm") {
    return (
      <g>
        <Soil />
        <path d="M30 50 V30" stroke="#B9825C" strokeWidth="4" strokeLinecap="round" />
        {[-140, -100, -60, -20].map((r, i) => (
          <path key={r} d="M0 0 C 6 -5, 14 -4, 20 1 C 14 -1, 7 0, 0 0 Z" fill={i % 2 ? "#26966B" : "#45AE7C"} transform={`translate(30 30) rotate(${r + 90})`} />
        ))}
      </g>
    );
  }
  // Sapling: a thin trunk with a few leaves, bigger each watering.
  const top = 50 - 14 - stage * 4;
  return (
    <g>
      <Soil />
      <path d={`M30 50 V${top}`} stroke="#8A5A3B" strokeWidth="3" strokeLinecap="round" />
      {[0, 1, 2].map((i) => {
        const y = top + 4 + i * 7;
        const d = i % 2 ? 1 : -1;
        return <path key={i} d={`M30 ${y} C ${30 + d * 6} ${y - 6}, ${30 + d * 12} ${y - 4}, ${30 + d * 13} ${y} C ${30 + d * 8} ${y + 3}, ${30 + d * 3} ${y + 2}, 30 ${y} Z`} fill={i % 2 ? "#26966B" : "#45AE7C"} />;
      })}
      <circle cx="30" cy={top} r="5" fill="#45AE7C" />
    </g>
  );
}

function SeedPacket({ def }: { def: GardenItemDef }) {
  return (
    <g>
      <rect x="12" y="6" width="36" height="48" rx="5" fill="#F6E7C8" stroke="#C9A97B" strokeWidth="2" />
      <path d="M12 14 h36" stroke="#C9A97B" strokeWidth="2" strokeDasharray="3 2" />
      <g transform="translate(15 15) scale(0.5)">{render(def)}</g>
      <ellipse cx="24" cy="48" rx="2.5" ry="1.8" fill="#C99A2E" />
      <ellipse cx="30" cy="49" rx="2.5" ry="1.8" fill="#C99A2E" />
      <ellipse cx="36" cy="48" rx="2.5" ry="1.8" fill="#C99A2E" />
    </g>
  );
}

function render(def: GardenItemDef) {
  switch (def.kind) {
    case "flower":
      return <Flower x={30} y={22} color={def.color} scale={1.3} />;
    case "butterfly":
      return <Butterfly x={30} y={28} color={def.color} scale={1.1} />;
    case "tree":
      return def.id === "palm" ? <PalmTree x={30} y={14} scale={0.4} /> : <RoundTree x={30} y={30} scale={def.id === "tree-big" ? 0.42 : 0.34} tone={def.id === "tree-big" ? "deep" : "light"} />;
    case "fruit":
      return (
        <g>
          <RoundTree x={30} y={30} scale={0.34} />
          <circle cx="22" cy="22" r="4" fill="#E2483D" />
          <circle cx="36" cy="18" r="4" fill="#E2483D" />
          <circle cx="32" cy="30" r="4" fill="#E2483D" />
        </g>
      );
    case "bird":
      return (
        <g className="animate-bob">
          <ellipse cx="30" cy="34" rx="13" ry="11" fill="#74C9F4" stroke="#145C46" strokeWidth="2" />
          <circle cx="36" cy="30" r="2.5" fill="#145C46" />
          <path d="M42 32 L50 34 L42 37 Z" fill="#FFD166" />
          <path d="M22 34 C 26 28, 32 30, 32 38 C 28 40, 24 38, 22 34 Z" fill="#E5F5FF" />
          <path d="M26 46 v6 M33 46 v6" stroke="#C9772E" strokeWidth="2" />
        </g>
      );
    case "pond":
      return (
        <g>
          <ellipse cx="30" cy="40" rx="26" ry="12" fill="#74C9F4" stroke="#4B9BD0" strokeWidth="2" />
          <ellipse cx="22" cy="38" rx="7" ry="3" fill="#fff" opacity="0.6" />
          <circle cx="40" cy="42" r="4" fill="#45AE7C" />
          <circle cx="12" cy="34" r="3" fill="#A98C6E" />
        </g>
      );
    case "stone":
      return (
        <g>
          <ellipse cx="26" cy="44" rx="14" ry="9" fill="#B8B2A7" stroke="#8C857A" strokeWidth="2" />
          <ellipse cx="42" cy="46" rx="8" ry="6" fill="#CFC9BE" stroke="#8C857A" strokeWidth="2" />
        </g>
      );
    case "path":
      return (
        <g fill="#E8D2A6" stroke="#C9A97B" strokeWidth="2">
          <ellipse cx="18" cy="48" rx="9" ry="5" />
          <ellipse cx="34" cy="38" rx="9" ry="5" />
          <ellipse cx="46" cy="26" rx="8" ry="4.5" />
        </g>
      );
    case "bench":
      return (
        <g>
          <rect x="8" y="28" width="44" height="6" rx="2" fill="#B9825C" stroke="#5E3B24" strokeWidth="2" />
          <rect x="8" y="38" width="44" height="6" rx="2" fill="#B9825C" stroke="#5E3B24" strokeWidth="2" />
          <path d="M12 44 v10 M48 44 v10" stroke="#5E3B24" strokeWidth="3" />
        </g>
      );
    case "lantern":
      return (
        <g>
          <path d="M30 6 v6" stroke="#5E3B24" strokeWidth="2" />
          <path d="M22 14 h16 l-2 6 h-12 Z" fill="#C99A2E" />
          <path d="M22 20 h16 v20 a 8 8 0 0 1 -16 0 Z" fill="#FFD166" stroke="#C99A2E" strokeWidth="2" />
          <path d="M30 22 a 4 4 0 1 0 4 6 a 3 3 0 1 1 -4 -6" fill="#FF9F68" />
          <circle cx="30" cy="32" r="14" fill="#FFD166" opacity="0.25" className="animate-twinkle" />
          <path d="M26 48 h8 v4 h-8 Z" fill="#C99A2E" />
        </g>
      );
  }
}
