"use client";
import { Bone, BookOpen, CheckCircle2, Clock, CloudRain, Droplets, Egg, Gift, Hand, Heart, Info, Lock, Move, ShoppingBasket, Star, Trash2, Wheat, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GrowthStage } from "@/components/illustrations/GrowthStage";
import { Nabta } from "@/components/illustrations/Nabta";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Num, Panel, ProgressBar } from "@/components/ui/misc";
import { FRUITS, GARDEN_LEVELS, GARDEN_SLOTS, GOOD_PROJECTS, PALETTE_ITEMS, isPlant, levelForPoints, levelProgress, nextLevel, plotsForLevel, type GardenItemDef } from "@/config/garden";
import { quranIndex } from "@/content";
import { useT } from "@/i18n";
import { todayKey } from "@/lib/dates";
import { playTone } from "@/lib/sound";
import type { GardenState, PlacedItem } from "@/lib/types";
import { useActiveProfile, useApp } from "@/store/app";
import { Bed, BedRain, FarmYard, tileAt, type FarmBubble, type FarmSpot } from "./FarmYard";
import { PlantArt, type FruitLook } from "./PlantArt";
import { GardenItemArt } from "./GardenItemArt";
import { chooseProject, claimWell, collectEgg, farmOf, feedChickens, feedDog, giveBasket, patDog, givingOf, growthOf, harvest, isNight, itemDef, moveItem, placeItem, rain, removeItem, seasonFor, type GiveWay, type PlantState } from "./gardenLogic";

type Selection = { type: "palette"; itemId: string } | { type: "placed"; uid: string; moving?: boolean } | null;
type Toast = { id: number; tone: "good" | "info" | "warn"; text: string; extra?: string };

/** The first level at which a plot opens. */
function levelOpening(slot: number) {
  return GARDEN_LEVELS.find((l) => plotsForLevel(l.level) > slot)?.level ?? GARDEN_LEVELS.length;
}

/** "m:ss" under an hour, otherwise "h:mm:ss". Arabic-friendly and short. */
function clock(ms: number) {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? `${h}:` : ""}${mm}:${String(sec).padStart(2, "0")}`;
}

/** One count in the top bar of the farm. */
function HudChip({ icon, label, value, testId }: { icon: React.ReactNode; label: string; value: number; testId?: string }) {
  return (
    <p className="flex items-center gap-1.5 rounded-2xl bg-black/25 px-3 py-1.5 text-sm font-extrabold" data-testid={testId}>
      {icon}
      <span className="sr-only sm:not-sr-only">{label}:</span>
      <Num value={value} />
    </p>
  );
}

/** The plant standing on a bed: one tree, or three small flower plants in a row. */
function BedPlant({ slot, def, stage, look }: { slot: number; def: GardenItemDef; stage: number; look: FruitLook }) {
  const { x, y } = tileAt(slot);
  if (!isPlant(def)) return <GardenItemArt def={def} box={{ x: x - 26, y: y - 44, w: 52, h: 52 }} />;
  if (def.kind === "flower") {
    return (
      <g>
        {[[-19, -4], [19, -4], [0, 6]].map(([dx, dy]) => (
          <svg key={`${dx}`} x={x + dx - 18} y={y + dy - 40} width="36" height="43" viewBox="0 0 100 120" aria-hidden>
            <PlantArt def={def} stage={stage} fruit="none" />
          </svg>
        ))}
      </g>
    );
  }
  return (
    <svg x={x - 48} y={y - 103} width="96" height="115" viewBox="0 0 100 120" aria-hidden>
      <PlantArt def={def} stage={stage} fruit={look} />
    </svg>
  );
}

/** A small sign over a bed: thirsty, time left, or ready to pick. */
function BedBadge({ slot, state, msLeft, tall }: { slot: number; state: PlantState; msLeft: number; tall: boolean }) {
  const { x, y } = tileAt(slot);
  const top = y - (tall ? 112 : 50);
  if (state === "thirsty")
    return (
      <g pointerEvents="none" className="animate-bob">
        <circle cx={x + 28} cy={top + 18} r="10" fill="#FFFFFF" stroke="#3AA0E0" strokeWidth="2" />
        <path d={`M${x + 28} ${top + 11} q6 7 0 13 q-6 -6 0 -13 Z`} fill="#3AA0E0" />
      </g>
    );
  if (state === "fruit")
    return (
      <g pointerEvents="none" className="animate-bob">
        <circle cx={x + 28} cy={top + 18} r="11" fill="#FFD166" stroke="#C99A2E" strokeWidth="2" />
        <text x={x + 28} y={top + 23} textAnchor="middle" fontSize="13">
          ✋
        </text>
      </g>
    );
  if (state === "growing") {
    const text = clock(msLeft);
    const w = text.length * 6.6 + 10;
    return (
      <g pointerEvents="none">
        <rect x={x - w / 2} y={y + 6} width={w} height="15" rx="7.5" fill="#FFFFFF" opacity="0.92" />
        <text x={x} y={y + 17} textAnchor="middle" fontSize="11" fontWeight="800" fill="#2B2B2B" style={{ fontVariantNumeric: "tabular-nums" }} direction="ltr">
          {text}
        </text>
      </g>
    );
  }
  return null;
}

/** Small drawings of finished projects of good, placed beside the garden. No people are drawn. */
/** A finished project of good, standing on the hill behind the yard at (x, y). */
function ProjectArt({ id, x, y }: { id: string; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.7) translate(-100 -150)`} data-project={id}>
      <ProjectShape id={id} x={100} />
    </g>
  );
}

function ProjectShape({ id, x }: { id: string; x: number }) {
  switch (id) {
    case "water-cooler":
      return (
        <g transform={`translate(${x} 150)`}>
          <rect x="-10" y="-22" width="20" height="24" rx="3" fill="#E5F5FF" stroke="#4B9BD0" strokeWidth="2" />
          <rect x="-6" y="-18" width="12" height="6" rx="1" fill="#74C9F4" />
          <path d="M-3 -6 h6 v3 h-6 z" fill="#4B9BD0" />
        </g>
      );
    case "well":
      return (
        <g transform={`translate(${x} 152)`}>
          <path d="M-14 -30 L0 -40 L14 -30 Z" fill="#B9825C" stroke="#5E3B24" strokeWidth="1.5" />
          <path d="M-11 -30 V-10 M11 -30 V-10" stroke="#5E3B24" strokeWidth="2.5" />
          <path d="M-14 -12 h28 v12 a 14 4 0 0 1 -28 0 Z" fill="#CFC9BE" stroke="#8C857A" strokeWidth="1.5" />
          <path d="M0 -30 V-20" stroke="#5E3B24" strokeWidth="1" />
          <rect x="-3" y="-20" width="6" height="5" fill="#8A5A3B" />
        </g>
      );
    case "orchard":
      return (
        <g transform={`translate(${x} 150)`}>
          {[-14, 0, 14].map((dx) => (
            <g key={dx} transform={`translate(${dx} 0)`}>
              <path d="M-1.5 0 V-22 H1.5 V0 Z" fill="#B9825C" />
              {[-140, -100, -60, -20].map((r) => (
                <path key={r} d="M0 0 C 4 -3, 9 -3, 12 1 C 8 0, 4 0, 0 0 Z" fill="#26966B" transform={`translate(0 -22) rotate(${r + 90})`} />
              ))}
            </g>
          ))}
        </g>
      );
    case "school":
      return (
        <g transform={`translate(${x} 152)`}>
          <rect x="-18" y="-24" width="36" height="24" fill="#FFF1DC" stroke="#C99A2E" strokeWidth="1.5" />
          <path d="M-21 -24 L0 -36 L21 -24 Z" fill="#45AE7C" stroke="#1F7F59" strokeWidth="1.5" />
          <rect x="-4" y="-12" width="8" height="12" fill="#B9825C" />
          <rect x="-14" y="-18" width="6" height="6" fill="#74C9F4" />
          <rect x="8" y="-18" width="6" height="6" fill="#74C9F4" />
          <path d="M-4 -31 h8 v4 h-8 z M0 -31 v4" fill="#fff" stroke="#1F7F59" strokeWidth="0.8" />
        </g>
      );
    default:
      return null;
  }
}

export function GardenView() {
  const t = useT();
  const profile = useActiveProfile();
  const update = useApp((s) => s.updateProfile);
  const sound = useApp((s) => s.settings.sound);
  const [sel, setSel] = useState<Selection>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [raining, setRaining] = useState(0);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [bubble, setBubble] = useState<FarmBubble>(null);
  const [eating, setEating] = useState(false);
  const toastSeq = useRef(0);
  const prevStates = useRef<Map<string, PlantState> | null>(null);
  const wellChecked = useRef<string | null>(null);

  // The clock runs on the client only (hydration) and ticks every second for the countdowns.
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = toast.id;
    // Only close this toast: a newer one may have arrived in the same moment (e.g. a tab waking up).
    const timer = window.setTimeout(() => setToast((cur) => (cur?.id === id ? null : cur)), toast.tone === "good" ? 6000 : 7000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!bubble) return;
    const id = bubble.id;
    const timer = window.setTimeout(() => setBubble((cur) => (cur?.id === id ? null : cur)), 3000);
    return () => window.clearTimeout(timer);
  }, [bubble]);

  useEffect(() => {
    if (!eating) return;
    const timer = window.setTimeout(() => setEating(false), 3500);
    return () => window.clearTimeout(timer);
  }, [eating]);

  useEffect(() => {
    if (!raining) return;
    const timer = window.setTimeout(() => setRaining(0), 2600);
    return () => window.clearTimeout(timer);
  }, [raining]);

  const say = (tone: Toast["tone"], text: string, extra?: string) => setToast({ id: ++toastSeq.current, tone, text, extra });

  const now = nowMs ?? 0;
  const points = profile?.points ?? 0;
  const level = levelForPoints(points);
  const nxt = nextLevel(points);
  const open = plotsForLevel(level.level);
  const g: GardenState = profile?.garden ?? { placed: [], water: 0, wateredAt: {}, timeOfDay: "auto", season: "auto" };
  const giving = profile ? givingOf(profile) : null;
  const farm = profile ? farmOf(profile) : null;
  const today = nowMs === null ? null : todayKey(new Date(nowMs));
  const nowDate = nowMs === null ? null : new Date(nowMs);
  const night = g.timeOfDay === "night" || (g.timeOfDay === "auto" && nowDate !== null && isNight(nowDate));
  const season = g.season === "auto" ? seasonFor(nowDate ?? new Date(2026, 3, 1)) : g.season;
  const bySlot = new Map(g.placed.map((p) => [p.slot, p]));
  const stateOf = (p: PlacedItem) => growthOf(p, now);
  const selected = sel?.type === "placed" ? g.placed.find((p) => p.uid === sel.uid) : undefined;
  const selectedDef = selected ? itemDef(selected.item) : undefined;
  const paletteDef = sel?.type === "palette" ? itemDef(sel.itemId) : undefined;
  const usedOpen = g.placed.filter((p) => p.slot < open).length;
  const full = usedOpen >= open;
  const thirsty = nowMs === null ? 0 : g.placed.filter((p) => stateOf(p).state === "thirsty").length;
  const growing = nowMs === null ? 0 : g.placed.filter((p) => stateOf(p).state === "growing").length;
  const basketCount = giving ? Object.values(giving.basket).reduce((a, b) => a + b, 0) : 0;
  const currentProject = giving?.current ? GOOD_PROJECTS.find((p) => p.id === giving.current) : undefined;

  // Tell the child when something finished growing while they watch.
  useEffect(() => {
    if (nowMs === null || !profile) return;
    const next = new Map(profile.garden.placed.map((p) => [p.uid, growthOf(p, nowMs).state]));
    const prev = prevStates.current;
    prevStates.current = next;
    if (!prev) return;
    for (const p of profile.garden.placed) {
      const before = prev.get(p.uid);
      const after = next.get(p.uid);
      if (before !== "growing" || after === "growing") continue;
      const def = itemDef(p.item);
      if (!def) continue;
      const gr = growthOf(p, nowMs);
      playTone("success", sound);
      if (after === "fruit") setToast({ id: ++toastSeq.current, tone: "good", text: t.garden.ripeNow(def.name) });
      else if (gr.grown) setToast({ id: ++toastSeq.current, tone: "good", text: t.garden.grownNow(def.name), extra: def.fruit ? t.garden.thirstyHint : undefined });
      else setToast({ id: ++toastSeq.current, tone: "good", text: t.garden.grewNow(def.name) });
      break;
    }
  }, [nowMs, profile, sound, t]);

  // On a narrow phone the farm scrolls sideways: start in its middle, where the beds are.
  const boardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = boardRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const mid = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollLeft = getComputedStyle(el).direction === "rtl" ? -mid : mid;
  }, []);

  // A finished well gives one drop of water a day.
  useEffect(() => {
    if (!profile || nowMs === null) return;
    const day = todayKey(new Date(nowMs));
    if (wellChecked.current === `${profile.id}@${day}`) return;
    wellChecked.current = `${profile.id}@${day}`;
    if (!claimWell(profile, day).claimed) return;
    void update(profile.id, (p) => claimWell(p, day).profile);
    setToast({ id: ++toastSeq.current, tone: "good", text: t.garden.wellGift });
  }, [profile, nowMs, update, t]);

  const nameOf = (p: PlacedItem, def: GardenItemDef | undefined) => {
    if (!def) return "";
    if (!isPlant(def)) return def.name;
    return stateOf(p).stage === 0 ? t.garden.seedsOf(def.name) : def.name;
  };
  const stageName = (p: PlacedItem, def: GardenItemDef) => {
    const gr = stateOf(p);
    if (gr.grown) return t.garden.stage.grown;
    if (gr.stage === 0) return t.garden.stage.seed;
    if (gr.stage / gr.growth < 0.5) return t.garden.stage.sprout;
    return def.kind === "flower" ? t.garden.stage.bud : t.garden.stage.sapling;
  };
  const stateLine = (p: PlacedItem, def: GardenItemDef) => {
    const gr = stateOf(p);
    if (gr.state === "growing") return gr.grown ? t.garden.ripensIn(clock(gr.msLeft)) : t.garden.growsIn(clock(gr.msLeft));
    if (gr.state === "thirsty") return t.garden.thirstyHint;
    if (gr.state === "fruit") return t.garden.ripeNow(def.name);
    return def.kind === "flower" ? t.garden.doneHint : t.garden.state.done;
  };

  async function onSlot(slot: number) {
    if (!profile) return;
    const occupant = bySlot.get(slot);
    if (!occupant && slot >= open) {
      say("info", t.garden.plotLocked(levelOpening(slot)));
      return;
    }
    if (sel?.type === "palette" && !occupant) {
      const def = itemDef(sel.itemId);
      if (!def || !isPlant(def)) return;
      await update(profile.id, (p) => placeItem(p, def.id, slot));
      playTone("tap", sound);
      say("good", t.garden.planted(t.garden.seedsOf(def.name), def.growth), g.water > 0 ? t.garden.thirstyHint : t.garden.noWater);
      return;
    }
    if (sel?.type === "placed" && sel.moving && !occupant) {
      await update(profile.id, (p) => moveItem(p, sel.uid, slot));
      playTone("tap", sound);
      setSel(null);
      return;
    }
    if (!occupant) {
      say("info", t.garden.pickItemFirst);
      return;
    }
    const def = itemDef(occupant.item);
    if (def?.fruit && stateOf(occupant).state === "fruit") {
      await pick(occupant);
      return;
    }
    setSel(sel?.type === "placed" && sel.uid === occupant.uid ? null : { type: "placed", uid: occupant.uid });
  }

  async function pick(p: PlacedItem) {
    if (!profile) return;
    const def = itemDef(p.item);
    if (!def?.fruit) return;
    const at = new Date().getTime();
    const res = harvest(profile, p.uid, at);
    if (!res.picked) return;
    await update(profile.id, (x) => harvest(x, p.uid, at).profile);
    playTone("success", sound);
    say("good", t.garden.picked(res.picked, def.fruit.plural), t.garden.afterPick);
  }

  async function onRain() {
    if (!profile) return;
    if (g.placed.length === 0) return say("info", t.garden.nothingPlanted);
    const at = new Date().getTime();
    const res = rain(profile, at);
    if (res.result === "noWater") return say("warn", t.garden.noWater);
    if (res.result === "nothingThirsty") return say("info", t.garden.nothingThirsty);
    await update(profile.id, (p) => rain(p, at).profile);
    setNowMs(at);
    setRaining(at);
    playTone("success", sound);
    say("good", t.garden.rained(res.watered), t.garden.comeBack(res.soonestMin));
  }

  async function onGive(way: GiveWay) {
    if (!profile || !giving) return;
    const res = giveBasket(profile, way);
    if (!res.given) return say("info", t.garden.basketEmpty);
    await update(profile.id, (p) => giveBasket(p, way).profile);
    playTone("celebrate", sound);
    const tip = t.garden.realLife[giving.total % t.garden.realLife.length];
    if (res.built.length) {
      const name = GOOD_PROJECTS.find((x) => x.id === res.built[res.built.length - 1])?.name ?? "";
      say("good", t.garden.built(name), tip);
    } else {
      say("good", currentProject ? t.garden.gave(res.given, currentProject.name) : t.garden.gaveNoProject(res.given), tip);
    }
  }

  const lines = t.home.mascot;
  const tell = (spot: FarmSpot, tone: Toast["tone"], text: string, extra?: string) => {
    setBubble({ spot, text, id: toastSeq.current + 1 });
    say(tone, text, extra);
  };

  /** The farm's animals and house. Care is a happy daily extra: nothing is ever hungry, sad or lost. */
  async function onFarm(spot: FarmSpot) {
    if (!profile) return;
    const day = todayKey(new Date());
    if (spot === "house") {
      playTone("tap", sound);
      return tell("house", "info", lines[toastSeq.current % lines.length]);
    }
    if (spot === "dog") {
      await update(profile.id, (p) => patDog(p));
      playTone("tap", sound);
      if (night) return tell("dog", "info", t.garden.farm.dogSleeping);
      const pats = t.garden.farm.dogPats;
      return tell("dog", "good", pats[(farm?.dogPats ?? 0) % pats.length]);
    }
    if (spot === "bowl") {
      if (!feedDog(profile, day).fed) return tell("dog", "info", t.garden.farm.dogFull);
      await update(profile.id, (p) => feedDog(p, day).profile);
      setEating(true);
      playTone("success", sound);
      return tell("dog", "good", t.garden.farm.dogFed);
    }
    if (farm?.eggReady) {
      await update(profile.id, (p) => collectEgg(p).profile);
      playTone("success", sound);
      return tell("coop", "good", t.garden.farm.eggCollected);
    }
    if (!feedChickens(profile, day).fed) return tell("coop", "info", t.garden.farm.chickensFull);
    await update(profile.id, (p) => feedChickens(p, day).profile);
    playTone("success", sound);
    tell("coop", "good", t.garden.farm.chickensFed);
  }
  const howIcons = [BookOpen, CloudRain, Clock, Gift];
  const refs = selectedDef?.quranRefs?.filter((r) => quranIndex.some((q) => q.number === r.surah && q.available)) ?? [];

  return (
    <>
      <PageHeader title={t.garden.title} sub={t.garden.subtitle} art="garden" />

      <section aria-labelledby="garden-how" className="mb-4 rounded-[2rem] bg-white p-2.5 shadow-[var(--shadow-soft)] sm:p-4">
        <h2 id="garden-how" className="mb-2 text-base text-leaf-deep sm:text-lg">
          {t.garden.howTitle}
        </h2>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {t.garden.how.map((step, i) => {
            const Icon = howIcons[i];
            return (
              <li key={step} className="flex items-center gap-2 rounded-2xl bg-mint/50 p-1.5 text-xs font-bold sm:p-2 sm:text-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-leaf-deep">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="sr-only">{i + 1}. </span>
                  {step}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
        <section aria-labelledby="garden-stage" className="relative self-start overflow-hidden rounded-[2.5rem] bg-[#6DBE5A] shadow-[var(--shadow-soft)]">
          <h2 id="garden-stage" className="sr-only">
            {t.garden.title}
          </h2>
          {/* Top bar: everything the child has, at a glance */}
          <div className="flex flex-wrap items-center gap-2 bg-[#5E3B24]/85 p-2 text-white sm:gap-3 sm:p-3" data-testid="farm-hud">
            <div className="min-w-32 flex-1">
              <p className="text-xs font-bold opacity-90">{t.garden.levelOf(level.level)}</p>
              <p className="text-sm font-extrabold">{level.name}</p>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full bg-sun" style={{ width: `${Math.round(levelProgress(points) * 100)}%` }} />
              </div>
            </div>
            <HudChip icon={<Star className="h-5 w-5 text-sun" aria-hidden />} label={t.garden.hud.points} value={points} />
            <HudChip icon={<Droplets className="h-5 w-5 text-[#9ED8FF]" aria-hidden />} label={t.garden.water} value={g.water} testId="water-count" />
            <HudChip icon={<ShoppingBasket className="h-5 w-5 text-[#FFD7A8]" aria-hidden />} label={t.garden.basket} value={basketCount} />
            <HudChip icon={<Gift className="h-5 w-5 text-[#FFC2D1]" aria-hidden />} label={t.garden.hud.giving} value={giving?.total ?? 0} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#5E3B24]/60 px-3 py-2 text-white">
            <p className="text-sm font-extrabold" data-testid="thirsty-count">
              {nowMs === null ? "" : t.garden.thirstyCount(thirsty)}
            </p>
            <Button onClick={onRain} disabled={!profile} data-testid="rain-button" className="whitespace-nowrap">
              <CloudRain className="h-5 w-5" aria-hidden />
              {t.garden.rainAction}
            </Button>
          </div>
          {/* The farm board scrolls sideways on small phones, like a real farm game. */}
          <div className="overflow-x-auto" ref={boardRef}>
            <div className="min-w-[560px] sm:min-w-0">
              <FarmYard
                night={night}
                season={season}
                level={level.level}
                levelLabel={`${level.name} — ${t.garden.levelOf(level.level)}`}
                dogFedToday={!!farm && today !== null && farm.dogFedDay === today}
                chickensFedToday={!!farm && today !== null && farm.chickensFedDay === today}
                eggReady={!!farm?.eggReady}
                eating={eating}
                bubble={bubble}
                labels={{ dog: t.garden.farm.dogLabel, bowl: t.garden.farm.bowlLabel, coop: t.garden.farm.coopLabel, egg: t.garden.farm.eggLabel, house: t.garden.farm.houseLabel }}
                projects={(giving?.built ?? []).map((id, i) => (
                  <ProjectArt key={id} id={id} x={[250, 286, 214, 322][i] ?? 250} y={[112, 96, 100, 74][i] ?? 112} />
                ))}
                beds={
                  <g role="group" aria-label={t.garden.title}>
                    {Array.from({ length: GARDEN_SLOTS }).map((_, slot) => {
                      const placed = bySlot.get(slot);
                      const def = placed ? itemDef(placed.item) : undefined;
                      const gr = placed ? stateOf(placed) : undefined;
                      const isSel = !!placed && sel?.type === "placed" && placed.uid === sel.uid;
                      const locked = !placed && slot >= open;
                      const target = !placed && !locked && (sel?.type === "palette" || (sel?.type === "placed" && !!sel.moving));
                      const label =
                        placed && def && gr
                          ? `${nameOf(placed, def)}${isPlant(def) ? ` — ${stageName(placed, def)} — ${stateLine(placed, def)}` : ""} — ${t.garden.slot(slot + 1)}`
                          : locked
                            ? `${t.garden.lockedSlot} — ${t.garden.locked(levelOpening(slot))}`
                            : `${t.garden.emptySlot} — ${t.garden.slot(slot + 1)}`;
                      return (
                        <Bed key={slot} slot={slot} locked={locked} selected={isSel} target={target} label={label} state={nowMs === null ? undefined : gr?.state} onActivate={() => void onSlot(slot)}>
                          {def && placed && gr ? <BedPlant slot={slot} def={def} stage={gr.stage} look={gr.state === "fruit" ? "ripe" : gr.grown && gr.state === "growing" && !!def.fruit ? "unripe" : "none"} /> : null}
                        </Bed>
                      );
                    })}
                    {/* Signs over the beds (thirsty, time left, ready) stay on top of every plant. */}
                    {nowMs !== null
                      ? g.placed.map((p) => {
                          const gr = stateOf(p);
                          const def = itemDef(p.item);
                          return <BedBadge key={p.uid} slot={p.slot} state={gr.state} msLeft={gr.msLeft} tall={!!def?.fruit && gr.stage >= 2} />;
                        })
                      : null}
                    {raining || growing > 0 ? (
                      <g data-testid="rain" data-growing={growing} aria-hidden>
                        {g.placed
                          .filter((p) => nowMs !== null && stateOf(p).state === "growing")
                          .map((p) => (
                            <BedRain key={p.uid} slot={p.slot} night={night} />
                          ))}
                      </g>
                    ) : null}
                  </g>
                }
                onSpot={(spot) => void onFarm(spot)}
              />
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-2 bg-[#C8925A]/40 px-2 py-2" role="group" aria-label={t.garden.farm.title}>
            <Button size="sm" variant="secondary" onClick={() => void onFarm("bowl")} data-testid="feed-dog">
              <Bone className="h-5 w-5" aria-hidden />
              {t.garden.farm.feedDog}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => void onFarm("dog")} data-testid="play-dog">
              <Heart className="h-5 w-5" aria-hidden />
              {t.garden.farm.playDog}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => void onFarm("coop")} data-testid="feed-chickens">
              {farm?.eggReady ? <Egg className="h-5 w-5" aria-hidden /> : <Wheat className="h-5 w-5" aria-hidden />}
              {farm?.eggReady ? t.garden.farm.collectEgg : t.garden.farm.feedChickens}
            </Button>
          </div>
          <div className="p-3 sm:p-4">
            <p className="mb-2 text-center text-sm font-extrabold text-white drop-shadow" data-testid="garden-plots">
              {t.garden.plots(open, GARDEN_SLOTS)}
            </p>
            {selected && selectedDef ? (
              <div className="relative mt-3 flex flex-wrap items-center gap-3 rounded-3xl bg-white p-3 pe-14 shadow-[var(--shadow-soft)]" data-testid="selected-bar">
                <GardenItemArt def={selectedDef} stage={stateOf(selected).stage} fruit={stateOf(selected).state === "fruit"} className="h-16 w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-extrabold text-leaf-deep">{nameOf(selected, selectedDef)}</p>
                  {isPlant(selectedDef) ? (
                    <>
                      <p className="text-sm font-bold">
                        {stageName(selected, selectedDef)} · {t.garden.progress(stateOf(selected).stage, selectedDef.growth)}
                      </p>
                      <p className="text-sm font-bold text-[#1F5F8B]" data-testid="selected-state">
                        {nowMs === null ? "" : stateLine(selected, selectedDef)}
                      </p>
                    </>
                  ) : null}
                  {refs.length ? (
                    <p className="mt-1 text-sm">
                      {t.garden.quranTitle}:{" "}
                      {refs.map((r, i) => {
                        const q = quranIndex.find((x) => x.number === r.surah);
                        return (
                          <span key={`${r.surah}-${r.from}`}>
                            {i ? "، " : ""}
                            <Link href={`/quran/${r.surah}/`} className="font-bold text-leaf-deep underline">
                              {`سورة ${q?.nameAr ?? r.surah} ${r.from === r.to ? `(${r.from})` : `(${r.from}–${r.to})`}`}
                            </Link>
                          </span>
                        );
                      })}
                    </p>
                  ) : null}
                  {sel?.type === "placed" && sel.moving ? <p className="text-sm text-ink-soft">{t.garden.moveHint}</p> : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {stateOf(selected).state === "fruit" ? (
                    <Button onClick={() => pick(selected)} data-testid="pick-button">
                      <Hand className="h-5 w-5" aria-hidden />
                      {t.garden.pick}
                    </Button>
                  ) : null}
                  <Button size="sm" variant="ghost" aria-pressed={sel?.type === "placed" && !!sel.moving} onClick={() => setSel({ type: "placed", uid: selected.uid, moving: !(sel?.type === "placed" && sel.moving) })}>
                    <Move className="h-4 w-4" aria-hidden />
                    {t.garden.move}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={async () => {
                      if (profile) await update(profile.id, (p) => removeItem(p, selected.uid));
                      setSel(null);
                    }}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                    {t.garden.remove}
                  </Button>
                </div>
                <button type="button" onClick={() => setSel(null)} aria-label={t.garden.cancel} className="absolute end-1 top-1 flex h-12 w-12 items-center justify-center rounded-full hover:bg-mint">
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
            ) : paletteDef ? (
              <p className="mt-3 rounded-3xl bg-white p-3 text-center font-extrabold text-leaf-deep shadow-[var(--shadow-soft)]">{t.garden.selectedHint(t.garden.seedsOf(paletteDef.name))}</p>
            ) : null}
          </div>
        </section>

        <div className="space-y-4">
          <Panel>
            <p className="text-sm font-bold text-ink-soft">{t.garden.levelOf(level.level)}</p>
            <p className="text-2xl font-extrabold text-leaf-deep" data-testid="garden-level">
              {level.name}
            </p>
            <ProgressBar value={levelProgress(points)} label={t.home.level} className="mt-2" />
            <p className="mt-1 text-sm">{nxt ? t.garden.toNext(nxt.minPoints - points, nxt.name) : t.garden.maxLevel}</p>
            <p className="mt-2 text-xs text-ink-soft">{t.garden.rule}</p>
            <p className="mt-1 text-xs text-ink-soft">{t.garden.visitors}</p>
          </Panel>

          <Panel>
            <h2 className="text-lg text-leaf-deep">{t.garden.items}</h2>
            <p className="text-sm text-ink-soft">{full ? t.garden.full : t.garden.placeHint}</p>
            <ul className="mt-3 grid grid-cols-4 gap-2 xl:grid-cols-3">
              {PALETTE_ITEMS.map((item) => {
                const locked = item.unlockLevel > level.level;
                const active = sel?.type === "palette" && sel.itemId === item.id;
                const name = t.garden.seedsOf(item.name);
                const tag = item.fruit ? t.garden.fruitTag : t.garden.seedTag(item.growth ?? 0);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={!profile}
                      onClick={() => (locked ? say("info", `${name}: ${t.garden.locked(item.unlockLevel)}`) : setSel(active ? null : { type: "palette", itemId: item.id }))}
                      aria-pressed={active}
                      aria-label={locked ? `${name} — ${t.garden.locked(item.unlockLevel)}` : `${name} — ${tag}`}
                      title={locked ? t.garden.locked(item.unlockLevel) : name}
                      data-testid={`palette-${item.id}`}
                      data-locked={locked || undefined}
                      className={`relative flex aspect-square w-full flex-col items-center justify-center rounded-2xl bg-mint/60 transition ${active ? "ring-4 ring-leaf" : ""} ${locked ? "opacity-60" : "hover:bg-mint"}`}
                    >
                      <GardenItemArt def={item} packet className="h-3/4 w-3/4" />
                      <span className="text-[0.65rem] font-bold leading-tight">{tag}</span>
                      {locked ? (
                        <span className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white/60 text-xs font-bold">
                          <Lock className="h-4 w-4" aria-hidden />
                          {item.unlockLevel}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel>
            <h2 className="flex items-center gap-2 text-lg text-leaf-deep">
              <ShoppingBasket className="h-5 w-5" aria-hidden />
              {t.garden.basket}
            </h2>
            {basketCount && giving ? (
              <>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {Object.entries(giving.basket)
                    .filter(([, n]) => n > 0)
                    .map(([key, n]) => (
                      <li key={key} className="flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-sm font-bold">
                        <span className="inline-block h-3 w-3 rounded-full" style={{ background: FRUITS[key]?.color ?? "#999" }} aria-hidden />
                        <Num value={n} /> {FRUITS[key]?.plural ?? key}
                      </li>
                    ))}
                </ul>
                <p className="mt-3 text-sm font-extrabold">{t.garden.giveTitle(basketCount)}</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(["needy", "neighbors", "family"] as const).map((way) => (
                    <Button key={way} size="sm" variant="secondary" onClick={() => onGive(way)} data-testid={`give-${way}`}>
                      {t.garden.ways[way]}
                    </Button>
                  ))}
                </div>
              </>
            ) : (
              <p className="mt-1 text-sm text-ink-soft">{t.garden.basketEmpty}</p>
            )}
            <p className="mt-3 rounded-2xl bg-sun/20 p-2 text-xs font-bold">{t.garden.givingNote}</p>
          </Panel>

          <Panel>
            <h2 className="text-lg text-leaf-deep">{t.garden.projectsTitle}</h2>
            <p className="text-sm font-bold text-ink-soft" data-testid="giving-points">
              {t.garden.givingPoints(giving?.total ?? 0)}
            </p>
            <ul className="mt-3 space-y-2">
              {GOOD_PROJECTS.map((pr) => {
                const isBuilt = giving?.built.includes(pr.id);
                const isCurrent = giving?.current === pr.id;
                return (
                  <li key={pr.id} className={`rounded-2xl p-2 ${isCurrent ? "bg-mint ring-2 ring-leaf" : "bg-cream"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-extrabold">{pr.name}</p>
                        <p className="text-xs text-ink-soft">{pr.result}</p>
                      </div>
                      {isBuilt ? (
                        <span className="flex items-center gap-1 text-sm font-extrabold text-leaf-deep">
                          <CheckCircle2 className="h-5 w-5" aria-hidden />
                          {t.garden.builtTag}
                        </span>
                      ) : isCurrent ? (
                        <span className="text-xs font-extrabold text-leaf-deep">{t.garden.collecting}</span>
                      ) : (
                        <Button size="sm" variant="ghost" onClick={() => profile && update(profile.id, (p) => chooseProject(p, pr.id))}>
                          {t.garden.chooseProject}
                        </Button>
                      )}
                    </div>
                    {isCurrent && giving ? <ProgressBar value={Math.min(1, giving.progress / pr.cost)} label={t.garden.projectProgress(giving.progress, pr.cost)} className="mt-2" /> : null}
                    {isCurrent && giving ? <p className="mt-1 text-xs font-bold">{t.garden.projectProgress(giving.progress, pr.cost)}</p> : null}
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel className="grid grid-cols-2 gap-3">
            <label className="text-sm font-bold">
              {t.garden.dayNight}
              <select
                className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-leaf/20 bg-cream px-2"
                value={g.timeOfDay}
                disabled={!profile}
                onChange={(e) => profile && update(profile.id, (p) => ({ ...p, garden: { ...p.garden, timeOfDay: e.target.value as GardenState["timeOfDay"] } }))}
              >
                <option value="auto">{t.garden.auto}</option>
                <option value="day">{t.garden.day}</option>
                <option value="night">{t.garden.night}</option>
              </select>
            </label>
            <label className="text-sm font-bold">
              {t.garden.season}
              <select
                className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-leaf/20 bg-cream px-2"
                value={g.season}
                disabled={!profile}
                onChange={(e) => profile && update(profile.id, (p) => ({ ...p, garden: { ...p.garden, season: e.target.value as GardenState["season"] } }))}
              >
                <option value="auto">{t.garden.auto}</option>
                {(["spring", "summer", "autumn", "winter"] as const).map((s) => (
                  <option key={s} value={s}>
                    {t.garden.seasons[s]}
                  </option>
                ))}
              </select>
            </label>
          </Panel>
        </div>
      </div>

      <section className="mt-8" aria-labelledby="journey">
        <h2 id="journey" className="mb-3 text-2xl text-leaf-deep">
          {t.garden.journey}
        </h2>
        <ol className="flex gap-3 overflow-x-auto pb-2" tabIndex={0} aria-label={t.garden.journey}>
          {GARDEN_LEVELS.map((l) => (
            <li key={l.key} className={`flex min-w-28 flex-col items-center rounded-3xl p-3 text-center ${l.level <= level.level ? "bg-white shadow-[var(--shadow-soft)]" : "bg-white/50 grayscale-[60%]"}`}>
              <GrowthStage level={l.level} className="h-16 w-16" />
              <span className="text-sm font-extrabold">{l.name}</span>
              <span className="text-xs text-ink-soft">{l.minPoints}</span>
            </li>
          ))}
        </ol>
        {profile?.recent.length ? (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {profile.recent.slice(0, 6).map((r) => (
              <li key={r.key}>
                <Link href={r.href} className="flex min-h-12 items-center rounded-2xl bg-white px-4 font-bold hover:bg-mint">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <div className="pointer-events-none fixed inset-x-3 top-20 z-40 mx-auto max-w-md md:top-24" aria-live="polite" role="status" data-testid="garden-message">
        {toast ? (
          <div
            key={toast.id}
            className={`pointer-events-auto flex animate-toast-in items-center gap-3 rounded-[2rem] bg-white p-3 shadow-[var(--shadow-float)] ring-4 ${toast.tone === "good" ? "ring-leaf" : toast.tone === "warn" ? "ring-sun" : "ring-sky"}`}
          >
            <Nabta mood={toast.tone === "good" ? "celebrating" : "happy"} className="h-16 w-16 shrink-0" />
            <div className="flex-1">
              <p className="flex items-start gap-1 text-base font-extrabold text-ink sm:text-lg">
                {toast.tone === "warn" ? <Droplets className="mt-1 h-5 w-5 shrink-0 text-sky" aria-hidden /> : toast.tone === "info" ? <Info className="mt-1 h-5 w-5 shrink-0 text-[#1F5F8B]" aria-hidden /> : null}
                {toast.text}
              </p>
              {toast.extra ? <p className="mt-1 text-sm font-bold text-leaf-deep">{toast.extra}</p> : null}
            </div>
            <button type="button" onClick={() => setToast(null)} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full hover:bg-mint" aria-label={t.app.close}>
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}
