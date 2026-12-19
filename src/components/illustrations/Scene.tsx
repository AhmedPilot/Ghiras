/**
 * Story / scenario scenery. Landscapes and objects only — never prophets,
 * angels, or any depiction of Allah. Original SVG compositions.
 */
import { Bird, Cloud, Flower, PalmTree, RoundTree, Sprout } from "./Nature";

type SkyKind = "day" | "night" | "dusk" | "indoor";

function Sky({ kind }: { kind: SkyKind }) {
  const stops =
    kind === "night" ? ["#1D2B5A", "#43579E"] : kind === "dusk" ? ["#FFB88A", "#FFE3B8"] : kind === "indoor" ? ["#FFF6E3", "#FFFBF1"] : ["#9EDBFA", "#E5F5FF"];
  return (
    <>
      <defs>
        <linearGradient id={`sky-${kind}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stops[0]} />
          <stop offset="1" stopColor={stops[1]} />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#sky-${kind})`} />
      {kind === "night" &&
        [[40, 30], [90, 60], [150, 24], [220, 50], [280, 20], [340, 46], [370, 90], [120, 100]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 1.8 : 2.6} fill="#FFF8D6" className="animate-twinkle" style={{ animationDelay: `${i * 0.35}s` }} />
        ))}
      {kind === "night" && <path d="M330 36 a 18 18 0 1 0 16 26 a 14 14 0 1 1 -16 -26 Z" fill="#FFF3C4" />}
      {kind === "day" && <circle cx="340" cy="44" r="24" fill="#FFD166" />}
      {kind === "dusk" && <circle cx="320" cy="150" r="34" fill="#FF9F68" opacity="0.9" />}
    </>
  );
}

const ground = (color: string, d = "M0 170 C 100 150, 300 190, 400 160 L400 240 L0 240 Z") => <path d={d} fill={color} />;

function Waves({ y, color = "#74C9F4" }: { y: number; color?: string }) {
  return (
    <g>
      <path d={`M0 ${y} C 50 ${y - 10}, 100 ${y + 10}, 150 ${y} S 250 ${y - 10}, 300 ${y} S 400 ${y + 10}, 400 ${y} L400 240 L0 240 Z`} fill={color} />
      <path d={`M0 ${y + 24} C 60 ${y + 14}, 120 ${y + 34}, 200 ${y + 24} S 340 ${y + 14}, 400 ${y + 24}`} stroke="#fff" strokeWidth="3" fill="none" opacity="0.6" />
    </g>
  );
}

function Boat({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="animate-bob">
      <path d="M-70 0 L70 0 L50 30 L-50 30 Z" fill="#8A5A3B" stroke="#5E3B24" strokeWidth="3" strokeLinejoin="round" />
      <rect x="-40" y="-26" width="80" height="26" rx="4" fill="#B9825C" stroke="#5E3B24" strokeWidth="3" />
      <path d="M-30 -26 L0 -46 L30 -26 Z" fill="#C9935F" stroke="#5E3B24" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="-20" cy="-13" r="4" fill="#FFD166" />
      <circle cx="0" cy="-13" r="4" fill="#FFD166" />
      <circle cx="20" cy="-13" r="4" fill="#FFD166" />
    </g>
  );
}

function Mountain({ x, y, s = 1, color = "#9C8BCF" }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-90 0 L-10 -110 L70 0 Z" fill={color} />
      <path d="M-28 -86 L-10 -110 L8 -86 L0 -80 L-10 -90 L-20 -80 Z" fill="#fff" opacity="0.85" />
    </g>
  );
}

function Cube({ x, y }: { x: number; y: number }) {
  // A respectful, simplified Kaaba silhouette (building only).
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-40 0 L0 14 L40 0 L40 -54 L0 -40 L-40 -54 Z" fill="#183B35" />
      <path d="M-40 -54 L0 -68 L40 -54 L0 -40 Z" fill="#2B4D46" />
      <path d="M-40 -38 L0 -24 L40 -38 L40 -32 L0 -18 L-40 -32 Z" fill="#FFD166" />
    </g>
  );
}

function Well({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="0" rx="40" ry="10" fill="#5E3B24" />
      <path d="M-40 0 V30 C -40 40, 40 40, 40 30 V0" fill="#B9A58C" stroke="#7A6650" strokeWidth="3" />
      <path d="M-40 14 H40 M-40 26 H40" stroke="#7A6650" strokeWidth="2" />
      <path d="M-34 -2 V-48 M34 -2 V-48 M-40 -48 H40" stroke="#8A5A3B" strokeWidth="5" strokeLinecap="round" />
      <path d="M0 -48 V-18" stroke="#5E3B24" strokeWidth="2" />
      <rect x="-7" y="-20" width="14" height="12" rx="2" fill="#74C9F4" stroke="#5E3B24" strokeWidth="2" />
    </g>
  );
}

function Whale({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="animate-bob">
      <path d="M-90 0 C -80 -40, 40 -50, 70 -10 L100 -30 L96 6 L110 24 L72 10 C 40 40, -70 40, -90 0 Z" fill="#4B7BB8" stroke="#2D4F7C" strokeWidth="3" />
      <path d="M-80 6 C -40 26, 20 26, 60 10" stroke="#BFD7F2" strokeWidth="6" fill="none" strokeLinecap="round" />
      <circle cx="-56" cy="-10" r="4" fill="#183B35" />
      <path d="M-30 -42 C -34 -56, -26 -62, -20 -70 M-30 -42 C -24 -54, -16 -58, -8 -60" stroke="#BFE7FF" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Palace({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-70" y="-60" width="140" height="60" fill="#F6EAD0" stroke="#B9825C" strokeWidth="3" />
      {[-50, -20, 10, 40].map((cx) => (
        <path key={cx} d={`M${cx} 0 V-30 a 10 10 0 0 1 20 0 V0`} fill="#E8D2A6" stroke="#B9825C" strokeWidth="2" />
      ))}
      <path d="M-80 -60 H80 L70 -72 H-70 Z" fill="#D9B98A" stroke="#B9825C" strokeWidth="3" />
      <rect x="-90" y="-96" width="20" height="96" fill="#F6EAD0" stroke="#B9825C" strokeWidth="3" />
      <rect x="70" y="-96" width="20" height="96" fill="#F6EAD0" stroke="#B9825C" strokeWidth="3" />
    </g>
  );
}

function Cave({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-150 60 C -120 -40, -40 -90, 20 -80 C 90 -70, 150 -10, 170 60 Z" fill="#A98C6E" />
      <path d="M-40 60 C -40 10, -10 -20, 20 -20 C 50 -20, 70 10, 70 60 Z" fill="#3B2B20" />
      <path d="M-100 20 l20 -6 M100 10 l18 4 M60 -50 l16 6" stroke="#8C7158" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function City({ y }: { y: number }) {
  const b = [
    [20, 60],
    [70, 90],
    [130, 50],
    [180, 80],
    [240, 64],
    [300, 96],
    [350, 56],
  ];
  return (
    <g>
      {b.map(([x, h], i) => (
        <g key={i}>
          <rect x={x} y={y - h} width="44" height={h} rx="3" fill={i % 2 ? "#F6EAD0" : "#EFDDB8"} stroke="#C9A97B" strokeWidth="2" />
          <rect x={x + 10} y={y - h + 14} width="8" height="10" rx="2" fill="#B9825C" opacity="0.6" />
          <rect x={x + 26} y={y - h + 14} width="8" height="10" rx="2" fill="#B9825C" opacity="0.6" />
        </g>
      ))}
    </g>
  );
}

function Room({ children }: { children?: React.ReactNode }) {
  return (
    <g>
      <rect y="180" width="400" height="60" fill="#E8D2A6" />
      <path d="M0 180 H400" stroke="#C9A97B" strokeWidth="3" />
      {children}
    </g>
  );
}

const scenes: Record<string, () => React.ReactNode> = {
  garden: () => (
    <>
      <Sky kind="day" />
      <Cloud x={30} y={30} scale={0.6} />
      {ground("#7FD1A6")}
      <RoundTree x={80} y={130} scale={0.6} />
      <PalmTree x={320} y={110} scale={0.65} />
      <Flower x={170} y={190} color="#FF9F68" />
      <Flower x={210} y={200} color="#A78BFA" />
      <Flower x={250} y={186} color="#FFD166" />
      <path d="M0 214 C 120 200, 280 226, 400 206 L400 240 L0 240 Z" fill="#45AE7C" />
      <path d="M150 240 C 170 220, 200 210, 210 200 C 220 210, 240 225, 260 240 Z" fill="#74C9F4" opacity="0.7" />
    </>
  ),
  stars: () => (
    <>
      <Sky kind="night" />
      {ground("#2A4B5E", "M0 190 C 120 170, 260 200, 400 180 L400 240 L0 240 Z")}
      <PalmTree x={60} y={150} scale={0.5} />
    </>
  ),
  night: () => (
    <>
      <Sky kind="night" />
      {ground("#2F4A63")}
      <RoundTree x={330} y={150} scale={0.5} tone="light" />
    </>
  ),
  mountain: () => (
    <>
      <Sky kind="day" />
      <Mountain x={150} y={190} s={1.2} />
      <Mountain x={290} y={190} s={0.9} color="#B4A6DE" />
      {ground("#7FD1A6", "M0 190 C 120 176, 260 200, 400 186 L400 240 L0 240 Z")}
    </>
  ),
  valley: () => (
    <>
      <Sky kind="day" />
      <path d="M0 120 C 80 80, 140 100, 200 130 C 260 100, 320 80, 400 120 L400 240 L0 240 Z" fill="#BFEBD3" />
      {ground("#7FD1A6")}
      {[60, 110, 160, 230, 280, 330].map((x, i) => (
        <circle key={x} cx={x} cy={204 + (i % 2) * 6} r="3" fill="#5E3B24" />
      ))}
      <Sprout x={200} y={196} scale={0.8} />
    </>
  ),
  boat: () => (
    <>
      <Sky kind="day" />
      <Cloud x={40} y={40} scale={0.7} />
      <Waves y={170} />
      <Boat x={200} y={150} />
    </>
  ),
  ocean: () => (
    <>
      <Sky kind="dusk" />
      <Mountain x={320} y={170} s={0.6} color="#8C7BB8" />
      <Waves y={160} color="#4B9BD0" />
      <Boat x={170} y={140} />
      <Bird x={60} y={50} />
    </>
  ),
  sea: () => (
    <>
      <Sky kind="day" />
      <path d="M0 140 L150 140 L150 240 L0 240 Z" fill="#4B9BD0" />
      <path d="M250 140 L400 140 L400 240 L250 240 Z" fill="#4B9BD0" />
      <path d="M150 140 L250 140 L270 240 L130 240 Z" fill="#F6EAD0" />
      <path d="M150 140 C 140 170, 150 200, 130 240 M250 140 C 260 170, 250 200, 270 240" stroke="#fff" strokeWidth="5" fill="none" opacity="0.8" />
    </>
  ),
  river: () => (
    <>
      <Sky kind="day" />
      {ground("#7FD1A6")}
      <path d="M0 200 C 100 180, 200 220, 400 190 L400 230 C 220 250, 120 210, 0 236 Z" fill="#74C9F4" />
      <rect x="170" y="190" width="50" height="22" rx="6" fill="#B9825C" stroke="#5E3B24" strokeWidth="2" className="animate-bob" />
      <path d="M60 170 v-30 M70 172 v-36 M80 170 v-28" stroke="#45AE7C" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  whale: () => (
    <>
      <Sky kind="night" />
      <Waves y={120} color="#2C5F8E" />
      <Whale x={200} y={180} />
    </>
  ),
  city: () => (
    <>
      <Sky kind="day" />
      {ground("#F6EAD0")}
      <City y={190} />
    </>
  ),
  "fire-cool": () => (
    <>
      <Sky kind="day" />
      {ground("#7FD1A6")}
      <g transform="translate(200 190)">
        <path d="M-50 0 C -50 -40, -20 -50, -10 -80 C 0 -60, 20 -60, 20 -90 C 40 -60, 50 -40, 50 0 Z" fill="#BFE7FF" opacity="0.9" />
        <path d="M-30 0 C -30 -26, -10 -30, 0 -50 C 10 -30, 30 -26, 30 0 Z" fill="#E5F5FF" />
      </g>
      <Flower x={120} y={190} color="#FFD166" />
      <Flower x={280} y={192} color="#A78BFA" />
    </>
  ),
  kaaba: () => (
    <>
      <Sky kind="day" />
      <Mountain x={70} y={170} s={0.7} color="#C9A97B" />
      <Mountain x={340} y={170} s={0.8} color="#B9946A" />
      {ground("#F6EAD0", "M0 170 C 100 160, 300 180, 400 166 L400 240 L0 240 Z")}
      <Cube x={200} y={200} />
    </>
  ),
  desert: () => (
    <>
      <Sky kind="day" />
      <path d="M0 160 C 80 130, 160 150, 220 170 C 280 140, 340 140, 400 160 L400 240 L0 240 Z" fill="#F2D7A6" />
      {ground("#EBC98D")}
      <PalmTree x={90} y={120} scale={0.55} />
    </>
  ),
  well: () => (
    <>
      <Sky kind="day" />
      {ground("#EBC98D")}
      <Well x={200} y={180} />
      <PalmTree x={320} y={110} scale={0.55} />
    </>
  ),
  palace: () => (
    <>
      <Sky kind="day" />
      {ground("#F2D7A6")}
      <Palace x={200} y={190} />
      <PalmTree x={60} y={110} scale={0.55} />
    </>
  ),
  sky: () => (
    <>
      <Sky kind="day" />
      <Cloud x={40} y={60} scale={0.8} />
      <Cloud x={220} y={100} scale={0.6} />
      <Bird x={170} y={60} />
      <Bird x={210} y={80} scale={0.7} />
      {ground("#7FD1A6", "M0 210 C 120 196, 260 220, 400 204 L400 240 L0 240 Z")}
    </>
  ),
  cave: () => (
    <>
      <Sky kind="night" />
      <Cave x={190} y={180} />
      {ground("#8C7158", "M0 220 C 120 210, 260 230, 400 214 L400 240 L0 240 Z")}
    </>
  ),
  // Akhlaq scenes (everyday places)
  classroom: () => (
    <>
      <Sky kind="indoor" />
      <rect x="90" y="30" width="220" height="110" rx="8" fill="#26966B" stroke="#8A5A3B" strokeWidth="8" />
      <path d="M120 70 h80 M120 95 h120" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      <Room>
        <rect x="40" y="160" width="90" height="12" rx="4" fill="#B9825C" />
        <rect x="270" y="160" width="90" height="12" rx="4" fill="#B9825C" />
      </Room>
    </>
  ),
  home: () => (
    <>
      <Sky kind="indoor" />
      <rect x="250" y="40" width="100" height="90" rx="10" fill="#9EDBFA" stroke="#C9A97B" strokeWidth="6" />
      <path d="M300 40 v90 M250 85 h100" stroke="#C9A97B" strokeWidth="4" />
      <Room>
        <path d="M40 180 V140 a 16 16 0 0 1 16 -16 h120 a 16 16 0 0 1 16 16 V180 Z" fill="#A78BFA" />
        <rect x="56" y="140" width="120" height="24" rx="10" fill="#C4B1FF" />
      </Room>
    </>
  ),
  playground: () => (
    <>
      <Sky kind="day" />
      {ground("#7FD1A6")}
      <path d="M90 180 V90 h30 V180 M120 100 C 180 110, 200 160, 230 180" stroke="#FF9F68" strokeWidth="10" fill="none" strokeLinecap="round" />
      <RoundTree x={320} y={130} scale={0.6} />
    </>
  ),
  school: () => scenes.classroom(),
  shop: () => (
    <>
      <Sky kind="indoor" />
      {[50, 110].map((y) => (
        <g key={y}>
          <rect x="40" y={y} width="320" height="10" rx="3" fill="#B9825C" />
          {[60, 110, 160, 210, 260, 310].map((x, i) => (
            <rect key={x} x={x} y={y - 30} width="30" height="30" rx="6" fill={["#FF9F68", "#FFD166", "#74C9F4", "#A78BFA", "#45AE7C", "#FF9F68"][i]} />
          ))}
        </g>
      ))}
      <Room />
    </>
  ),
  park: () => (
    <>
      <Sky kind="day" />
      {ground("#7FD1A6")}
      <RoundTree x={90} y={130} scale={0.6} />
      <rect x="200" y="160" width="120" height="10" rx="4" fill="#B9825C" />
      <rect x="200" y="140" width="120" height="8" rx="4" fill="#B9825C" />
      <path d="M210 170 v20 M310 170 v20" stroke="#5E3B24" strokeWidth="6" />
    </>
  ),
  street: () => (
    <>
      <Sky kind="day" />
      <City y={150} />
      <rect y="150" width="400" height="90" fill="#6B7C85" />
      {[30, 90, 150, 210, 270, 330].map((x) => (
        <rect key={x} x={x} y="185" width="34" height="10" rx="3" fill="#fff" />
      ))}
    </>
  ),
  screen: () => (
    <>
      <Sky kind="indoor" />
      <rect x="120" y="30" width="160" height="180" rx="18" fill="#183B35" />
      <rect x="132" y="44" width="136" height="150" rx="8" fill="#E5F5FF" />
      <path d="M200 70 L230 82 V108 C 230 128, 216 140, 200 146 C 184 140, 170 128, 170 108 V82 Z" fill="#26966B" />
      <path d="M186 108 l10 10 l18 -20" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  bathroom: () => (
    <>
      <Sky kind="indoor" />
      <rect x="140" y="120" width="120" height="40" rx="18" fill="#fff" stroke="#9EDBFA" strokeWidth="4" />
      <path d="M200 120 V80 h30" stroke="#8C9BA5" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M230 90 v14" stroke="#74C9F4" strokeWidth="5" strokeLinecap="round" className="animate-twinkle" />
      <Room />
    </>
  ),
  bus: () => (
    <>
      <Sky kind="day" />
      <rect y="190" width="400" height="50" fill="#6B7C85" />
      <rect x="60" y="80" width="280" height="110" rx="20" fill="#FFD166" stroke="#C99A2E" strokeWidth="4" />
      {[80, 140, 200, 260].map((x) => (
        <rect key={x} x={x} y="96" width="46" height="40" rx="8" fill="#9EDBFA" />
      ))}
      <circle cx="110" cy="192" r="18" fill="#183B35" />
      <circle cx="290" cy="192" r="18" fill="#183B35" />
    </>
  ),
};

export const SCENE_KEYS = Object.keys(scenes);

export function Scene({ name, className, label }: { name: string; className?: string; label?: string }) {
  const render = scenes[name] ?? scenes.garden;
  return (
    <svg viewBox="0 0 400 240" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} preserveAspectRatio="xMidYMid slice">
      {render()}
    </svg>
  );
}
