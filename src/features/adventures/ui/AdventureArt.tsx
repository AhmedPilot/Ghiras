import type { AdventureId } from "../config";

/**
 * Original illustrated thumbnails for the five movement games. Each one shows what the child will
 * do (a caterpillar and numbered flowers, a path to a mosque, a runner helping, a balloon and stars,
 * a basin and water). Gentle CSS motion when `animated`; no people's faces in worship poses.
 */
export function AdventureArt({
  id,
  className = "",
  animated = false,
}: {
  id: AdventureId;
  className?: string;
  animated?: boolean;
}) {
  const a = animated ? "adv-anim" : "";
  return (
    <svg viewBox="0 0 320 200" className={className} role="img" aria-hidden>
      {id === "quran-journey" && <QuranJourneyArt a={a} />}
      {id === "mosque-maze" && <MosqueMazeArt a={a} />}
      {id === "good-deeds-runner" && <RunnerArt a={a} />}
      {id === "prayer-sky" && <SkyArt a={a} />}
      {id === "wudu-hero" && <WuduArt a={a} />}
    </svg>
  );
}

function Flower({
  x,
  y,
  n,
  c,
}: {
  x: number;
  y: number;
  n: number;
  c: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
        <circle
          key={r}
          cx={Math.round(Math.cos((r * Math.PI) / 180) * 13)}
          cy={Math.round(Math.sin((r * Math.PI) / 180) * 13)}
          r="8"
          fill={c}
        />
      ))}
      <circle r="12" fill="#FFF8EC" />
      <text
        y="5"
        textAnchor="middle"
        fontSize="14"
        fontWeight="800"
        fill="#14462F"
      >
        {n}
      </text>
    </g>
  );
}

function QuranJourneyArt({ a }: { a: string }) {
  return (
    <>
      <rect width="320" height="200" rx="28" fill="#BFE8C8" />
      <path
        d="M0 150 C80 120 160 170 320 140 L320 200 L0 200Z"
        fill="#8FD3A0"
      />
      <g className={a ? "adv-float" : ""}>
        <ellipse cx="60" cy="40" rx="30" ry="12" fill="#fff" opacity=".9" />
        <ellipse cx="250" cy="30" rx="36" ry="13" fill="#fff" opacity=".9" />
      </g>
      <Flower x={210} y={70} n={1} c="#F28CA5" />
      <Flower x={262} y={120} n={2} c="#FFB347" />
      <Flower x={150} y={150} n={3} c="#A78BFA" />
      <g className={a ? "adv-crawl" : ""}>
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            cx={70 - i * 20}
            cy={110}
            r="13"
            fill="#2F9A5C"
            stroke="#6FD093"
            strokeWidth="5"
          />
        ))}
        <circle cx="94" cy="106" r="18" fill="#2F9A5C" />
        <circle cx="94" cy="108" r="13" fill="#6FD093" />
        <circle cx="89" cy="103" r="4" fill="#fff" />
        <circle cx="100" cy="103" r="4" fill="#fff" />
        <circle cx="90" cy="104" r="2" fill="#14462F" />
        <circle cx="101" cy="104" r="2" fill="#14462F" />
        <path
          d="M88 112 Q94 117 100 112"
          stroke="#14462F"
          strokeWidth="2"
          fill="none"
        />
      </g>
    </>
  );
}

function MosqueMazeArt({ a }: { a: string }) {
  return (
    <>
      <rect width="320" height="200" rx="28" fill="#CFEFFF" />
      <circle
        cx="270"
        cy="40"
        r="18"
        fill="#FFD166"
        className={a ? "adv-pulse" : ""}
      />
      <rect x="20" y="120" width="280" height="64" rx="16" fill="#9FDCAE" />
      <path
        d="M40 170 H120 V140 H200 V110 H240"
        stroke="#F3E3C3"
        strokeWidth="18"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M40 170 H120 V140 H200 V110 H240"
        stroke="#FFE08A"
        strokeWidth="4"
        strokeDasharray="6 10"
        fill="none"
        className={a ? "adv-dash" : ""}
      />
      <g transform="translate(222 54)">
        <rect x="6" y="40" width="64" height="46" rx="6" fill="#FFF8EC" />
        <circle cx="38" cy="40" r="24" fill="#3FAF6C" />
        <rect x="16" y="40" width="44" height="7" fill="#FFF8EC" />
        <rect x="74" y="16" width="12" height="70" rx="4" fill="#FFF8EC" />
        <path d="M71 18 L80 0 L89 18Z" fill="#3FAF6C" />
        <path d="M30 86 V66 Q38 56 46 66 V86Z" fill="#2F9A5C" />
      </g>
      <g className={a ? "adv-walk" : ""}>
        <rect x="32" y="140" width="20" height="24" rx="8" fill="#74C9F4" />
        <circle cx="42" cy="132" r="10" fill="#F1C7A3" />
        <rect x="32" y="122" width="20" height="8" rx="4" fill="#3D2B1F" />
      </g>
      <g fill="#2F9A5C">
        <circle cx="100" cy="110" r="16" />
        <circle cx="160" cy="96" r="14" />
      </g>
    </>
  );
}

function RunnerArt({ a }: { a: string }) {
  return (
    <>
      <rect width="320" height="200" rx="28" fill="#FFE6D8" />
      <path d="M110 70 L40 200 H280 L210 70Z" fill="#F3E3C3" />
      <path
        d="M160 70 V200"
        stroke="#fff"
        strokeWidth="4"
        strokeDasharray="10 12"
      />
      <g transform="translate(220 120)">
        <ellipse cx="18" cy="34" rx="20" ry="6" fill="#000" opacity=".1" />
        <circle cx="10" cy="16" r="12" fill="#C9935F" />
        <circle cx="22" cy="4" r="9" fill="#C9935F" />
        <path
          d="M16 -2 L18 -10 L22 -3Z M26 -3 L30 -10 L30 -1Z"
          fill="#C9935F"
        />
        <ellipse
          cx="0"
          cy="30"
          rx="12"
          ry="5"
          fill="#74C9F4"
          className={a ? "adv-pulse" : ""}
        />
      </g>
      <g className={a ? "adv-bounce" : ""} transform="translate(140 110)">
        <rect x="0" y="22" width="26" height="34" rx="10" fill="#FF9F68" />
        <circle cx="13" cy="12" r="12" fill="#F1C7A3" />
        <rect x="1" y="0" width="24" height="8" rx="4" fill="#3D2B1F" />
        <rect x="-10" y="30" width="10" height="16" rx="3" fill="#74C9F4" />
      </g>
      <g transform="translate(60 140)">
        <rect width="28" height="34" rx="6" fill="#3FAF6C" />
        <path d="M6 10 h16 M6 18 h16" stroke="#fff" strokeWidth="3" />
      </g>
    </>
  );
}

function SkyArt({ a }: { a: string }) {
  return (
    <>
      <rect width="320" height="200" rx="28" fill="#D8CCFF" />
      <ellipse cx="80" cy="160" rx="70" ry="24" fill="#fff" opacity=".8" />
      <ellipse cx="250" cy="170" rx="80" ry="22" fill="#fff" opacity=".8" />
      <g className={a ? "adv-float" : ""}>
        <path
          d="M120 40 C120 5 200 5 200 40 C200 70 172 86 160 92 C148 86 120 70 120 40Z"
          fill="#FF9F68"
        />
        <path
          d="M145 12 C140 40 150 75 160 92 C170 75 180 40 175 12"
          fill="#FFD166"
        />
        <path
          d="M150 92 L152 108 M170 92 L168 108"
          stroke="#8A5A3B"
          strokeWidth="3"
        />
        <rect x="146" y="106" width="28" height="18" rx="5" fill="#8A5A3B" />
      </g>
      {[
        [240, 60],
        [270, 100],
        [60, 70],
      ].map(([x, y], i) => (
        <path
          key={i}
          className={a ? "adv-twinkle" : ""}
          transform={`translate(${x} ${y})`}
          d="M0 -14 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4Z"
          fill="#FFD166"
        />
      ))}
    </>
  );
}

function WuduArt({ a }: { a: string }) {
  return (
    <>
      <rect width="320" height="200" rx="28" fill="#DDF1FB" />
      <rect x="70" y="120" width="180" height="20" rx="10" fill="#FFFFFF" />
      <path
        d="M80 130 Q160 190 240 130Z"
        fill="#E7F5FB"
        stroke="#BFE7F7"
        strokeWidth="4"
      />
      <path d="M150 50 H190 V70 H178 V90 H162 V70 H150Z" fill="#A7A29A" />
      <rect x="172" y="40" width="22" height="10" rx="5" fill="#74C9F4" />
      <g className={a ? "adv-drip" : ""}>
        <path d="M170 96 Q164 108 170 114 Q176 108 170 96Z" fill="#74C9F4" />
        <path
          d="M170 120 Q166 128 170 132 Q174 128 170 120Z"
          fill="#74C9F4"
          opacity=".7"
        />
      </g>
      <g transform="translate(110 92)">
        <path d="M0 30 Q-6 10 8 6 L30 6 Q40 8 38 22 L34 34Z" fill="#F1C7A3" />
        <path
          d="M6 6 L8 -6 M14 6 L16 -8 M22 6 L24 -7 M30 6 L32 -4"
          stroke="#F1C7A3"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </g>
      <circle cx="270" cy="50" r="12" fill="#3FAF6C" />
      <path
        d="M264 50 L269 55 L277 45"
        stroke="#fff"
        strokeWidth="3"
        fill="none"
      />
    </>
  );
}
