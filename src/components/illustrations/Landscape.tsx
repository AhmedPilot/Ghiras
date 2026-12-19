/**
 * Original illustrated hero landscape: hills, trees, flowers, a small
 * peaceful mosque in the distance, sun, drifting clouds, birds and a
 * growing garden. Decorative only (aria-hidden).
 */
import { Cloud, Bird, Flower, RoundTree, PalmTree, Sprout } from "./Nature";

/** Round SVG coordinates so server and browser trig results match during hydration. */
const r2 = (n: number) => Math.round(n * 100) / 100;

export function Landscape({ night = false, className }: { night?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 1440 720" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1">
          {night ? (
            <>
              <stop offset="0" stopColor="#1D2B5A" />
              <stop offset="1" stopColor="#4B5FA8" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#9EDBFA" />
              <stop offset="0.65" stopColor="#E5F5FF" />
              <stop offset="1" stopColor="#FFFBF1" />
            </>
          )}
        </linearGradient>
        <radialGradient id="ls-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF3C4" />
          <stop offset="0.6" stopColor="#FFD166" />
          <stop offset="1" stopColor="#FFD166" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ls-hill1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#BFEBD3" />
          <stop offset="1" stopColor="#9FDDBC" />
        </linearGradient>
        <linearGradient id="ls-hill2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7FD1A6" />
          <stop offset="1" stopColor="#4DB584" />
        </linearGradient>
        <linearGradient id="ls-hill3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#45AE7C" />
          <stop offset="1" stopColor="#26966B" />
        </linearGradient>
      </defs>

      <rect width="1440" height="720" fill="url(#ls-sky)" />

      {night ? (
        <g fill="#FFF8D6">
          {[[120, 80], [300, 140], [520, 60], [760, 120], [980, 50], [1200, 110], [1350, 70], [640, 200], [420, 230]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3 : 2} className="animate-twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
          ))}
          <path d="M1180 120 a 46 46 0 1 0 40 68 a 36 36 0 1 1 -40 -68 Z" fill="#FFF3C4" />
        </g>
      ) : (
        <g>
          <circle cx="1170" cy="150" r="150" fill="url(#ls-sun)" />
          <circle cx="1170" cy="150" r="62" fill="#FFD166" />
          <g stroke="#FFD166" strokeWidth="6" strokeLinecap="round" opacity="0.7">
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * Math.PI) / 6;
              return <line key={i} x1={r2(1170 + Math.cos(a) * 82)} y1={r2(150 + Math.sin(a) * 82)} x2={r2(1170 + Math.cos(a) * 104)} y2={r2(150 + Math.sin(a) * 104)} />;
            })}
          </g>
        </g>
      )}

      {/* drifting clouds */}
      <g opacity={night ? 0.35 : 0.95}>
        <g className="animate-drift" style={{ animationDuration: "90s" }}>
          <Cloud x={0} y={90} scale={1.2} />
        </g>
        <g className="animate-drift" style={{ animationDuration: "130s", animationDelay: "-60s" }}>
          <Cloud x={0} y={190} scale={0.8} />
        </g>
        <g className="animate-drift" style={{ animationDuration: "110s", animationDelay: "-30s" }}>
          <Cloud x={0} y={40} scale={0.6} />
        </g>
      </g>

      {/* birds */}
      {!night && (
        <g className="animate-fly" style={{ animationDuration: "28s" }}>
          <Bird x={0} y={220} />
          <Bird x={40} y={240} scale={0.7} />
          <Bird x={70} y={210} scale={0.55} />
        </g>
      )}

      {/* far hills + mosque */}
      <path d="M0 470 C 180 380, 360 400, 520 440 C 680 480, 820 360, 1000 380 C 1180 400, 1300 440, 1440 420 L1440 720 L0 720 Z" fill="url(#ls-hill1)" />
      <Mosque x={560} y={392} night={night} />

      {/* middle hills */}
      <path d="M0 540 C 200 470, 420 500, 600 530 C 800 560, 980 480, 1180 500 C 1300 512, 1380 530, 1440 520 L1440 720 L0 720 Z" fill="url(#ls-hill2)" />
      <RoundTree x={170} y={470} scale={0.9} />
      <PalmTree x={330} y={452} scale={0.85} />
      <RoundTree x={1240} y={470} scale={1.05} tone="light" />
      <PalmTree x={1100} y={446} scale={0.75} />

      {/* foreground garden */}
      <path d="M0 610 C 240 560, 520 600, 760 610 C 1000 620, 1220 570, 1440 590 L1440 720 L0 720 Z" fill="url(#ls-hill3)" />
      <path d="M560 720 C 620 660, 700 640, 760 612 C 800 640, 840 680, 880 720 Z" fill="#F6EAD0" opacity="0.9" />
      {[[80, 640, "#FF9F68"], [140, 660, "#FFD166"], [230, 630, "#A78BFA"], [420, 650, "#FFD166"], [980, 640, "#FF9F68"], [1060, 660, "#A78BFA"], [1300, 640, "#FFD166"], [1380, 662, "#FF9F68"], [1180, 650, "#fff"]].map(
        ([x, y, c], i) => (
          <Flower key={i} x={Number(x)} y={Number(y)} color={String(c)} delay={i * 0.4} />
        ),
      )}
      <Sprout x={500} y={640} scale={0.9} />
      <Sprout x={930} y={650} scale={0.7} />
      <Sprout x={1150} y={630} scale={0.8} />
    </svg>
  );
}

function Mosque({ x, y, night }: { x: number; y: number; night?: boolean }) {
  const wall = night ? "#D9DCEF" : "#FFFDF6";
  const dome = night ? "#B9C2E8" : "#DDF6E8";
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-6" y="-60" width="14" height="90" rx="4" fill={wall} stroke="#145C46" strokeWidth="2" />
      <path d="M-8 -60 L1 -80 L10 -60 Z" fill={dome} stroke="#145C46" strokeWidth="2" />
      <rect x="16" y="-10" width="96" height="40" rx="4" fill={wall} stroke="#145C46" strokeWidth="2" />
      <path d="M30 -10 C 30 -48, 98 -48, 98 -10 Z" fill={dome} stroke="#145C46" strokeWidth="2" />
      <path d="M64 -46 v-10" stroke="#145C46" strokeWidth="2" />
      <path d="M60 -60 a 5 5 0 1 0 6 6 a 4 4 0 1 1 -6 -6" fill="#FFD166" />
      <path d="M56 30 v-18 a 8 8 0 0 1 16 0 v18 Z" fill="#26966B" opacity="0.8" />
      <path d="M30 10 a 5 5 0 0 1 10 0 v8 h-10 Z M88 10 a 5 5 0 0 1 10 0 v8 h-10 Z" fill={night ? "#FFD166" : "#74C9F4"} opacity="0.8" />
    </g>
  );
}
