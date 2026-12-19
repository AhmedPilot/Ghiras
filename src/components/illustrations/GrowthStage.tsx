/** The seven growth stages of a child's garden (original SVG). */
import { Butterfly, Flower, PalmTree, RoundTree, Sprout } from "./Nature";

export function GrowthStage({ level, className, label }: { level: number; className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 160 140" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <ellipse cx="80" cy="124" rx="70" ry="14" fill="#BFEBD3" />
      <path d="M30 124 C 50 112, 110 112, 130 124 Z" fill="#8A5A3B" />
      {level === 1 && (
        <g>
          <ellipse cx="80" cy="114" rx="10" ry="7" fill="#C9935F" stroke="#5E3B24" strokeWidth="2" />
          <path d="M80 108 q 2 -6 6 -8" stroke="#45AE7C" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      )}
      {level === 2 && <Sprout x={80} y={104} scale={1.2} />}
      {level === 3 && (
        <g>
          <path d="M80 118 V70" stroke="#8A5A3B" strokeWidth="5" strokeLinecap="round" />
          {[[-1, 80], [1, 90], [-1, 98], [1, 70]].map(([d, y], i) => (
            <path key={i} d={`M80 ${y} C ${80 + d * 14} ${y - 10}, ${80 + d * 26} ${y - 6}, ${80 + d * 30} ${y} C ${80 + d * 20} ${y + 6}, ${80 + d * 8} ${y + 4}, 80 ${y} Z`} fill={i % 2 ? "#26966B" : "#45AE7C"} />
          ))}
        </g>
      )}
      {level === 4 && <RoundTree x={80} y={60} scale={0.8} />}
      {level === 5 && <PalmTree x={80} y={30} scale={0.9} />}
      {level === 6 && (
        <g>
          <RoundTree x={44} y={72} scale={0.55} tone="light" />
          <PalmTree x={116} y={44} scale={0.7} />
          <RoundTree x={80} y={66} scale={0.65} />
        </g>
      )}
      {level >= 7 && (
        <g>
          <ellipse cx="40" cy="118" rx="20" ry="6" fill="#74C9F4" />
          <RoundTree x={50} y={66} scale={0.55} tone="light" />
          <PalmTree x={118} y={40} scale={0.68} />
          <RoundTree x={86} y={62} scale={0.6} />
          <Flower x={20} y={100} color="#FF9F68" scale={0.8} />
          <Flower x={140} y={100} color="#A78BFA" scale={0.8} />
          <Butterfly x={130} y={30} scale={0.6} />
        </g>
      )}
    </svg>
  );
}
