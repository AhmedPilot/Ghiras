/** Reusable nature primitives for landscapes, the garden and story scenes. */

export function Cloud({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M20 60 C 0 60, 0 30, 24 30 C 28 8, 64 2, 78 22 C 94 8, 130 14, 128 40 C 150 40, 152 60, 132 60 Z" fill="#fff" />
      <path d="M20 60 C 60 66, 100 66, 132 60" stroke="#E5F5FF" strokeWidth="4" fill="none" />
    </g>
  );
}

export function Bird({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0 10 Q 10 0, 20 10 Q 30 0, 40 10"
      stroke="#183B35"
      strokeWidth="3.5"
      fill="none"
      strokeLinecap="round"
    />
  );
}

export function Flower({ x, y, color = "#FF9F68", delay = 0, scale = 1 }: { x: number; y: number; color?: string; delay?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="animate-sway" style={{ transformOrigin: "0px 30px", transformBox: "view-box", animationDelay: `${delay}s` }}>
        <path d="M0 30 C 2 20, -2 12, 0 4" stroke="#1F7F59" strokeWidth="3" fill="none" />
        <path d="M0 22 C 6 16, 12 18, 12 18 C 8 24, 2 24, 0 22 Z" fill="#45AE7C" />
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cx="0" cy="-5" rx="5" ry="7" fill={color} transform={`rotate(${r} 0 2)`} />
        ))}
        <circle cx="0" cy="2" r="4" fill="#FFF3C4" />
      </g>
    </g>
  );
}

export function RoundTree({ x, y, scale = 1, tone = "deep" }: { x: number; y: number; scale?: number; tone?: "deep" | "light" }) {
  const c1 = tone === "deep" ? "#26966B" : "#45AE7C";
  const c2 = tone === "deep" ? "#45AE7C" : "#7FD1A6";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-8 0 L-6 70 L6 70 L8 0 Z" fill="#8A5A3B" />
      <g className="animate-sway" style={{ transformOrigin: "0px 60px", transformBox: "view-box" }}>
        <circle cx="0" cy="-20" r="46" fill={c1} />
        <circle cx="-26" cy="0" r="30" fill={c1} />
        <circle cx="28" cy="-2" r="32" fill={c1} />
        <circle cx="-10" cy="-34" r="22" fill={c2} opacity="0.8" />
        <circle cx="14" cy="-10" r="6" fill="#FF9F68" />
        <circle cx="-22" cy="-6" r="5" fill="#FF9F68" />
        <circle cx="26" cy="-30" r="5" fill="#FF9F68" />
      </g>
    </g>
  );
}

export function PalmTree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-6 0 C -4 30, -10 60, -8 96 L 8 96 C 6 60, 10 30, 6 0 Z" fill="#B9825C" />
      {[10, 28, 46, 64, 82].map((yy) => (
        <path key={yy} d={`M-7 ${yy} q 7 4 14 0`} stroke="#8A5A3B" strokeWidth="2" fill="none" />
      ))}
      <g className="animate-sway" style={{ transformOrigin: "0px 0px", transformBox: "view-box" }}>
        {[-150, -110, -70, -30, 10].map((r, i) => (
          <path key={r} d="M0 0 C 20 -14, 50 -12, 70 4 C 48 -2, 24 0, 0 0 Z" fill={i % 2 ? "#26966B" : "#45AE7C"} transform={`rotate(${r + 180} 0 0)`} />
        ))}
        {[-60, -20].map((r) => (
          <path key={r} d="M0 0 C 20 -14, 50 -12, 70 4 C 48 -2, 24 0, 0 0 Z" fill="#26966B" transform={`rotate(${r} 0 0)`} />
        ))}
        <circle cx="-6" cy="8" r="5" fill="#C9772E" />
        <circle cx="4" cy="10" r="5" fill="#B3631F" />
      </g>
    </g>
  );
}

export function Sprout({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-18 20 C -10 10, 10 10, 18 20 Z" fill="#8A5A3B" />
      <path d="M0 14 C 0 6, 0 0, 0 -10" stroke="#1F7F59" strokeWidth="4" strokeLinecap="round" />
      <g className="animate-sway" style={{ transformOrigin: "0px 0px", transformBox: "view-box" }}>
        <path d="M0 -6 C -8 -20, -22 -20, -26 -14 C -20 -4, -8 -2, 0 -6 Z" fill="#45AE7C" />
        <path d="M0 -10 C 6 -26, 20 -28, 26 -22 C 20 -10, 8 -6, 0 -10 Z" fill="#26966B" />
      </g>
    </g>
  );
}

export function Butterfly({ x, y, color = "#A78BFA", scale = 1 }: { x: number; y: number; color?: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className="animate-bob">
      <ellipse cx="-8" cy="-4" rx="9" ry="11" fill={color} />
      <ellipse cx="8" cy="-4" rx="9" ry="11" fill={color} />
      <ellipse cx="-6" cy="8" rx="6" ry="7" fill={color} opacity="0.8" />
      <ellipse cx="6" cy="8" rx="6" ry="7" fill={color} opacity="0.8" />
      <rect x="-1.5" y="-10" width="3" height="24" rx="1.5" fill="#183B35" />
    </g>
  );
}
