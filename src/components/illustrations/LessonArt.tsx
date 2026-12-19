import { BookOpen, Clock, Compass, Ear, Eye, Hand, Heart, Landmark, Shirt, Sparkles, Star, type LucideIcon } from "lucide-react";
import { CategoryArt } from "./CategoryArt";
import { Scene } from "./Scene";

/** Faceless, simplified posture glyphs for prayer positions (no persons are portrayed in detail). */
function Pose({ kind }: { kind: "standing" | "ruku" | "sujud" | "sitting" }) {
  const c = "#26966B";
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden>
      <ellipse cx="60" cy="108" rx="48" ry="6" fill="#145C46" opacity="0.12" />
      <rect x="10" y="100" width="100" height="8" rx="4" fill="#A78BFA" opacity="0.5" />
      {kind === "standing" && (
        <g fill={c}>
          <circle cx="60" cy="22" r="11" />
          <rect x="48" y="36" width="24" height="40" rx="12" />
          <rect x="50" y="70" width="9" height="30" rx="4.5" />
          <rect x="61" y="70" width="9" height="30" rx="4.5" />
        </g>
      )}
      {kind === "ruku" && (
        <g fill={c}>
          <circle cx="26" cy="48" r="10" />
          <rect x="34" y="42" width="46" height="20" rx="10" />
          <rect x="70" y="56" width="9" height="44" rx="4.5" />
          <rect x="44" y="58" width="8" height="26" rx="4" />
        </g>
      )}
      {kind === "sujud" && (
        <g fill={c}>
          <circle cx="24" cy="90" r="10" />
          <path d="M32 84 C 50 56, 80 56, 92 82 L92 98 L36 98 Z" />
        </g>
      )}
      {kind === "sitting" && (
        <g fill={c}>
          <circle cx="56" cy="34" r="11" />
          <rect x="44" y="48" width="24" height="36" rx="12" />
          <rect x="36" y="84" width="52" height="14" rx="7" />
        </g>
      )}
    </svg>
  );
}

const ICONS: Record<string, LucideIcon> = {
  heart: Heart,
  pillars: Landmark,
  books: BookOpen,
  clothes: Shirt,
  compass: Compass,
  ear: Ear,
  eye: Eye,
  hands: Hand,
  arms: Hand,
  mouth: Sparkles,
  face: Sparkles,
  head: Sparkles,
  feet: Sparkles,
  sparkle: Sparkles,
  stars: Star,
  clock: Clock,
};

const SCENE: Record<string, string> = { dawn: "ocean", noon: "garden", afternoon: "valley", sunset: "ocean", night: "night" };

export function LessonArt({ name, className = "" }: { name: string; className?: string }) {
  if (["standing", "ruku", "sujud", "sitting"].includes(name))
    return (
      <div className={`flex items-center justify-center rounded-[2rem] bg-mint p-4 ${className}`}>
        <Pose kind={name as "standing"} />
      </div>
    );
  if (name in SCENE) return <Scene name={SCENE[name]} className={`rounded-[2rem] ${className}`} />;
  if (["mosque", "minaret"].includes(name)) return <Scene name="garden" className={`rounded-[2rem] ${className}`} />;
  if (name === "water") return <div className={`flex items-center justify-center rounded-[2rem] bg-sky-soft p-6 ${className}`}><CategoryArt name="wudu" className="h-full w-full" /></div>;
  if (name === "quran") return <div className={`flex items-center justify-center rounded-[2rem] bg-[#FFF1CC] p-6 ${className}`}><CategoryArt name="quran" className="h-full w-full" /></div>;
  if (name === "prayer-mat") return <div className={`flex items-center justify-center rounded-[2rem] bg-mint p-6 ${className}`}><CategoryArt name="prayer" className="h-full w-full" /></div>;
  const Icon = ICONS[name] ?? Sparkles;
  return (
    <div className={`flex items-center justify-center rounded-[2rem] bg-gradient-to-br from-mint to-sky-soft ${className}`}>
      <Icon className="h-1/2 w-1/2 text-leaf" strokeWidth={1.5} aria-hidden />
    </div>
  );
}
