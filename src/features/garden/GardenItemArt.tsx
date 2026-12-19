import type { GardenItemDef } from "@/config/garden";
import { Butterfly, Flower, PalmTree, RoundTree } from "@/components/illustrations/Nature";

/** Small SVG art for each unlockable garden item (viewBox 0 0 60 60). */
export function GardenItemArt({ def, className }: { def: GardenItemDef; className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden="true">
      {render(def)}
    </svg>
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
