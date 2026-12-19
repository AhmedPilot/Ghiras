"use client";
import { BookOpen, CheckCircle2, Droplets, Info, Lock, Move, Sprout as SproutIcon, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bird, Butterfly, Cloud } from "@/components/illustrations/Nature";
import { GrowthStage } from "@/components/illustrations/GrowthStage";
import { Nabta } from "@/components/illustrations/Nabta";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Num, Panel, ProgressBar } from "@/components/ui/misc";
import { GARDEN_COLS, GARDEN_LEVELS, GARDEN_SLOTS, PALETTE_ITEMS, isPlant, levelForPoints, levelProgress, nextLevel, plotsForLevel, type GardenItemDef } from "@/config/garden";
import { useT } from "@/i18n";
import { playTone } from "@/lib/sound";
import type { GardenState, PlacedItem } from "@/lib/types";
import { useActiveProfile, useApp } from "@/store/app";
import { GardenItemArt } from "./GardenItemArt";
import { growthOf, isNight, itemDef, moveItem, placeItem, removeItem, seasonFor, waterPlant } from "./gardenLogic";

type Selection = { type: "palette"; itemId: string } | { type: "placed"; uid: string; moving?: boolean } | null;
type Toast = { id: number; tone: "good" | "info" | "warn"; text: string; extra?: string };

const SEASON_GROUND: Record<string, [string, string]> = {
  spring: ["#7FD1A6", "#45AE7C"],
  summer: ["#6CC796", "#26966B"],
  autumn: ["#C9C27A", "#9A9A4E"],
  winter: ["#BFE0D0", "#8FC2AC"],
};

/** The first level at which a plot opens. */
function levelOpening(slot: number) {
  return GARDEN_LEVELS.find((l) => plotsForLevel(l.level) > slot)?.level ?? GARDEN_LEVELS.length;
}

export function GardenView() {
  const t = useT();
  const profile = useActiveProfile();
  const update = useApp((s) => s.updateProfile);
  const sound = useApp((s) => s.settings.sound);
  const [sel, setSel] = useState<Selection>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [rain, setRain] = useState<{ slot: number; key: number } | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const toastSeq = useRef(0);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read the clock only on the client to keep hydration stable
  useEffect(() => setNow(new Date()), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.tone === "good" ? 5000 : 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!rain) return;
    const timer = window.setTimeout(() => setRain(null), 2400);
    return () => window.clearTimeout(timer);
  }, [rain]);

  const say = (tone: Toast["tone"], text: string, extra?: string) => setToast({ id: ++toastSeq.current, tone, text, extra });

  const points = profile?.points ?? 0;
  const level = levelForPoints(points);
  const nxt = nextLevel(points);
  const open = plotsForLevel(level.level);
  const g: GardenState = profile?.garden ?? { placed: [], water: 0, wateredAt: {}, timeOfDay: "auto", season: "auto" };
  const night = g.timeOfDay === "night" || (g.timeOfDay === "auto" && now !== null && isNight(now));
  const season = g.season === "auto" ? seasonFor(now ?? new Date(2026, 3, 1)) : g.season;
  const [groundA, groundB] = SEASON_GROUND[season];
  const bySlot = new Map(g.placed.map((p) => [p.slot, p]));
  const selected = sel?.type === "placed" ? g.placed.find((p) => p.uid === sel.uid) : undefined;
  const selectedDef = selected ? itemDef(selected.item) : undefined;
  const paletteDef = sel?.type === "palette" ? itemDef(sel.itemId) : undefined;
  const usedOpen = g.placed.filter((p) => p.slot < open).length;
  const full = usedOpen >= open;

  // Visitors come by themselves: one butterfly per bloomed flower, one bird per grown tree.
  const bloomed = g.placed.filter((p) => itemDef(p.item)?.kind === "flower" && growthOf(p).grown).length;
  const trees = g.placed.filter((p) => ["tree", "fruit"].includes(itemDef(p.item)?.kind ?? "") && growthOf(p).grown).length;

  const nameOf = (p: PlacedItem, def: GardenItemDef | undefined) => {
    if (!def) return "";
    if (!isPlant(def)) return def.name;
    const gr = growthOf(p);
    return gr.grown ? def.name : gr.stage === 0 ? t.garden.seedsOf(def.name) : def.name;
  };
  const stageName = (p: PlacedItem, def: GardenItemDef) => {
    const gr = growthOf(p);
    if (gr.grown) return t.garden.stage.grown;
    if (gr.stage === 0) return t.garden.stage.seed;
    if (gr.stage / gr.growth < 0.5) return t.garden.stage.sprout;
    return def.kind === "flower" ? t.garden.stage.bud : t.garden.stage.sapling;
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
      if (!def) return;
      let newUid: string | undefined;
      await update(profile.id, (p) => {
        const next = placeItem(p, def.id, slot);
        newUid = next.garden.placed.find((x) => x.slot === slot)?.uid;
        return next;
      });
      playTone("tap", sound);
      if (isPlant(def)) {
        say("good", t.garden.planted(t.garden.seedsOf(def.name), def.growth), g.water > 0 ? t.garden.nowWaterIt : t.garden.noWater);
        setSel(newUid ? { type: "placed", uid: newUid } : null);
      } else {
        say("good", t.garden.placedDecor(def.name));
        setSel(null);
      }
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
    setSel(sel?.type === "placed" && sel.uid === occupant.uid ? null : { type: "placed", uid: occupant.uid });
  }

  async function water() {
    if (!profile) return;
    if (!selected || !selectedDef) {
      say("info", t.garden.pickPlantFirst);
      return;
    }
    const name = selectedDef.name;
    const { result } = waterPlant(profile, selected.uid);
    if (result === "noWater") return say("warn", t.garden.noWater);
    if (result === "notPlant") return say("info", t.garden.notPlant);
    if (result === "alreadyGrown") return say("info", t.garden.alreadyGrown(name));
    if (result === "missing") return;
    const at = new Date();
    const slot = selected.slot;
    await update(profile.id, (p) => waterPlant(p, selected.uid, at.getTime()).profile);
    setNow(at);
    setRain({ slot, key: at.getTime() });
    playTone("success", sound);
    if (result === "grownNow") {
      const extra = selectedDef.kind === "flower" ? t.garden.grownFlower : ["tree", "fruit"].includes(selectedDef.kind) ? t.garden.grownTree : undefined;
      say("good", t.garden.grownNow(name), extra);
    } else {
      say("good", t.garden.grew(name, growthOf(selected).left - 1));
    }
  }

  const lines = t.home.mascot;
  function talk() {
    say("info", lines[toastSeq.current % lines.length]);
  }
  const howIcons = [BookOpen, Droplets, SproutIcon, CheckCircle2];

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
        <section aria-labelledby="garden-stage" className="overflow-hidden rounded-[2.5rem] shadow-[var(--shadow-soft)]">
          <h2 id="garden-stage" className="sr-only">
            {t.garden.title}
          </h2>
          {/* Sky + main tree */}
          <div className={`relative h-56 sm:h-64 ${night ? "bg-gradient-to-b from-[#1D2B5A] to-[#4B5FA8]" : season === "autumn" ? "bg-gradient-to-b from-[#FFD9B0] to-[#FFF1DC]" : season === "winter" ? "bg-gradient-to-b from-[#CFE8F7] to-[#F2FAFF]" : "bg-gradient-to-b from-[#9EDBFA] to-[#E5F5FF]"}`}>
            <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
              {night ? (
                <>
                  {[[40, 30], [120, 60], [200, 20], [280, 50], [350, 30], [90, 110]].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r="2" fill="#FFF8D6" className="animate-twinkle" style={{ animationDelay: `${i * 0.4}s` }} />
                  ))}
                  <path d="M340 30 a 16 16 0 1 0 14 24 a 12 12 0 1 1 -14 -24 Z" fill="#FFF3C4" />
                </>
              ) : (
                <>
                  <circle cx="350" cy="40" r="22" fill="#FFD166" />
                  <g className="animate-drift" style={{ animationDuration: "80s" }}>
                    <Cloud x={0} y={30} scale={0.5} />
                  </g>
                  {[[70, 70, "#A78BFA"], [300, 95, "#74C9F4"], [250, 55, "#FF9F68"]].slice(0, Math.min(3, bloomed)).map(([x, y, c], i) => (
                    <g key={i} className="animate-bob" style={{ animationDelay: `${i * 0.7}s` }}>
                      <Butterfly x={x as number} y={y as number} color={c as string} scale={0.7} />
                    </g>
                  ))}
                  {[[150, 40], [220, 70]].slice(0, Math.min(2, trees)).map(([x, y], i) => (
                    <Bird key={i} x={x} y={y} scale={0.6} />
                  ))}
                </>
              )}
              <path d={`M0 170 C 100 150, 300 190, 400 160 L400 200 L0 200 Z`} fill={groundA} />
            </svg>
            <button
              type="button"
              onClick={talk}
              className="absolute bottom-2 start-3 z-10 h-24 w-24 rounded-full sm:h-28 sm:w-28"
              aria-label={t.garden.talkToNabta}
            >
              <Nabta mood={night ? "sleeping" : "happy"} className="h-full w-full" />
            </button>
            <div className="absolute inset-x-0 bottom-0 flex justify-center">
              <GrowthStage level={level.level} className="h-48 w-48 sm:h-56 sm:w-56" label={`${level.name} — ${t.garden.levelOf(level.level)}`} />
            </div>
          </div>
          {/* Plot grid */}
          <div className="p-3 sm:p-4" style={{ background: `linear-gradient(${groundA}, ${groundB})` }}>
            <p className="mb-2 text-center text-sm font-extrabold text-ink" data-testid="garden-plots">
              {t.garden.plots(open, GARDEN_SLOTS)}
            </p>
            <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${GARDEN_COLS}, minmax(0, 1fr))` }} role="group" aria-label={t.garden.title}>
              {Array.from({ length: GARDEN_SLOTS }).map((_, slot) => {
                const placed = bySlot.get(slot);
                const def = placed ? itemDef(placed.item) : undefined;
                const isSel = !!placed && sel?.type === "placed" && placed.uid === sel.uid;
                const locked = !placed && slot >= open;
                const target = !placed && !locked && (sel?.type === "palette" || (sel?.type === "placed" && sel.moving));
                const raining = rain?.slot === slot;
                const label = placed && def
                  ? `${nameOf(placed, def)}${isPlant(def) ? ` — ${stageName(placed, def)} — ${t.garden.progress(growthOf(placed).stage, def.growth)}` : ""} — ${t.garden.slot(slot + 1)}`
                  : locked
                    ? `${t.garden.lockedSlot} — ${t.garden.locked(levelOpening(slot))}`
                    : `${t.garden.emptySlot} — ${t.garden.slot(slot + 1)}`;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => onSlot(slot)}
                    data-testid={`slot-${slot}`}
                    aria-label={label}
                    aria-pressed={isSel}
                    className={`relative aspect-square min-h-12 overflow-hidden rounded-2xl transition ${
                      isSel ? "bg-sun/70 ring-4 ring-sun" : target ? "bg-white/40 ring-2 ring-dashed ring-white" : locked ? "bg-black/15" : placed ? "bg-white/10" : "bg-black/5 hover:bg-white/25"
                    }`}
                  >
                    {def && placed ? (
                      <span key={raining ? `art-${rain.key}` : "art"} className={`block h-full w-full ${raining ? "animate-grow-pop" : ""}`}>
                        <GardenItemArt def={def} stage={placed.stage} className="h-full w-full" />
                      </span>
                    ) : null}
                    {locked ? <Lock className="absolute inset-0 m-auto h-5 w-5 text-white/90" aria-hidden /> : null}
                    {placed && def && isPlant(def) && !growthOf(placed).grown ? (
                      <span className="absolute bottom-0.5 inset-x-0 flex justify-center gap-0.5" aria-hidden>
                        {Array.from({ length: def.growth }).map((_, i) => (
                          <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < growthOf(placed).stage ? "bg-sky" : "bg-white/70"}`} />
                        ))}
                      </span>
                    ) : null}
                    {raining ? (
                      <span key={`rain-${rain.key}`} className="pointer-events-none absolute inset-0" aria-hidden data-testid="rain">
                        <svg viewBox="0 0 60 24" className="absolute inset-x-0 top-0 w-full">
                          <path d="M12 18 C 4 18, 4 8, 13 8 C 15 1, 28 0, 32 6 C 38 1, 52 4, 50 12 C 57 12, 57 18, 50 18 Z" fill="#fff" stroke="#74C9F4" strokeWidth="1.5" />
                        </svg>
                        {[18, 30, 42, 24, 36].map((x, i) => (
                          <span
                            key={i}
                            className="absolute top-[30%] block h-2.5 w-1.5 animate-rain rounded-full bg-[#3AA0E0]"
                            style={{ left: `${x * (100 / 60)}%`, animationDelay: `${i * 0.12}s` }}
                          />
                        ))}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Action bar for the selected item: right under the plots, so the child sees it. */}
            {selected && selectedDef ? (
              <div className="relative mt-3 flex flex-wrap items-center gap-3 rounded-3xl bg-white p-3 pe-14 shadow-[var(--shadow-soft)]" data-testid="selected-bar">
                <GardenItemArt def={selectedDef} stage={selected.stage} className="h-16 w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-extrabold text-leaf-deep">{nameOf(selected, selectedDef)}</p>
                  {isPlant(selectedDef) ? (
                    <p className="text-sm font-bold">
                      {stageName(selected, selectedDef)} · {t.garden.progress(growthOf(selected).stage, selectedDef.growth)}
                    </p>
                  ) : (
                    <p className="text-sm font-bold">{t.garden.decorTag}</p>
                  )}
                  {sel?.type === "placed" && sel.moving ? <p className="text-sm text-ink-soft">{t.garden.moveHint}</p> : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {isPlant(selectedDef) && !growthOf(selected).grown ? (
                    <Button onClick={water} data-testid="water-selected" aria-label={t.garden.waterThis(selectedDef.name)}>
                      <Droplets className="h-5 w-5" aria-hidden />
                      {t.garden.waterAction}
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
              <p className="mt-3 rounded-3xl bg-white p-3 text-center font-extrabold text-leaf-deep shadow-[var(--shadow-soft)]">
                {t.garden.selectedHint(isPlant(paletteDef) ? t.garden.seedsOf(paletteDef.name) : paletteDef.name)}
              </p>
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
            <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-sky-soft p-3">
              <span className="flex items-center gap-2 font-bold" data-testid="water-count">
                <Droplets className="h-6 w-6 text-sky" aria-hidden />
                {t.garden.water}: <Num value={g.water} />
              </span>
              <Button size="sm" onClick={water} disabled={!profile} className="whitespace-nowrap" data-testid="water-button">
                {t.garden.waterAction}
              </Button>
            </div>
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
                const name = isPlant(item) ? t.garden.seedsOf(item.name) : item.name;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={!profile}
                      onClick={() => (locked ? say("info", `${name}: ${t.garden.locked(item.unlockLevel)}`) : setSel(active ? null : { type: "palette", itemId: item.id }))}
                      aria-pressed={active}
                      aria-label={locked ? `${name} — ${t.garden.locked(item.unlockLevel)}` : isPlant(item) ? `${name} — ${t.garden.seedTag(item.growth)}` : `${name} — ${t.garden.decorTag}`}
                      title={locked ? t.garden.locked(item.unlockLevel) : name}
                      data-testid={`palette-${item.id}`}
                      data-locked={locked || undefined}
                      className={`relative flex aspect-square w-full flex-col items-center justify-center rounded-2xl bg-mint/60 transition ${active ? "ring-4 ring-leaf" : ""} ${locked ? "opacity-60" : "hover:bg-mint"}`}
                    >
                      <GardenItemArt def={item} packet className="h-3/4 w-3/4" />
                      <span className="text-[0.65rem] font-bold leading-tight">{isPlant(item) ? t.garden.seedTag(item.growth) : t.garden.decorTag}</span>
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
