"use client";
import { Droplets, Lock, Move, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Butterfly, Cloud } from "@/components/illustrations/Nature";
import { GrowthStage } from "@/components/illustrations/GrowthStage";
import { Nabta } from "@/components/illustrations/Nabta";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Num, Panel, ProgressBar } from "@/components/ui/misc";
import { GARDEN_COLS, GARDEN_ITEMS, GARDEN_LEVELS, GARDEN_SLOTS, levelForPoints, levelProgress, nextLevel } from "@/config/garden";
import { useT } from "@/i18n";
import { playTone } from "@/lib/sound";
import type { GardenState } from "@/lib/types";
import { useActiveProfile, useApp } from "@/store/app";
import { GardenItemArt } from "./GardenItemArt";
import { isNight, moveItem, placeItem, removeItem, seasonFor, waterGarden } from "./gardenLogic";

type Selection = { type: "palette"; itemId: string } | { type: "placed"; uid: string } | null;

const SEASON_GROUND: Record<string, [string, string]> = {
  spring: ["#7FD1A6", "#45AE7C"],
  summer: ["#6CC796", "#26966B"],
  autumn: ["#C9C27A", "#9A9A4E"],
  winter: ["#BFE0D0", "#8FC2AC"],
};

export function GardenView() {
  const t = useT();
  const profile = useActiveProfile();
  const update = useApp((s) => s.updateProfile);
  const sound = useApp((s) => s.settings.sound);
  const [sel, setSel] = useState<Selection>(null);
  const [message, setMessage] = useState<string>("");
  const [splash, setSplash] = useState(0);
  const [now, setNow] = useState<Date | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read the clock only on the client to keep hydration stable
  useEffect(() => setNow(new Date()), []);

  const points = profile?.points ?? 0;
  const level = levelForPoints(points);
  const nxt = nextLevel(points);
  const g: GardenState = profile?.garden ?? { placed: [], water: 0, wateredAt: {}, timeOfDay: "auto", season: "auto" };
  const night = g.timeOfDay === "night" || (g.timeOfDay === "auto" && now !== null && isNight(now));
  const season = g.season === "auto" ? seasonFor(now ?? new Date(2026, 3, 1)) : g.season;
  const [groundA, groundB] = SEASON_GROUND[season];
  const bySlot = new Map(g.placed.map((p) => [p.slot, p]));
  const recentlyWatered = (slot: number) => (g.wateredAt[slot] ?? 0) > (now?.getTime() ?? 0) - 4000;

  async function onSlot(slot: number) {
    if (!profile) return;
    const occupant = bySlot.get(slot);
    if (sel?.type === "palette" && !occupant) {
      await update(profile.id, (p) => placeItem(p, sel.itemId, slot));
      playTone("tap", sound);
      setMessage(`${t.garden.slot(slot + 1)}: ${GARDEN_ITEMS.find((i) => i.id === sel.itemId)?.name ?? ""}`);
      return;
    }
    if (sel?.type === "placed" && !occupant) {
      await update(profile.id, (p) => moveItem(p, sel.uid, slot));
      playTone("tap", sound);
      setSel(null);
      return;
    }
    if (occupant) setSel(sel?.type === "placed" && sel.uid === occupant.uid ? null : { type: "placed", uid: occupant.uid });
  }

  async function water() {
    if (!profile || g.water <= 0) {
      setMessage(t.garden.noWater);
      return;
    }
    const at = new Date();
    await update(profile.id, (p) => waterGarden(p, at.getTime()));
    setNow(at);
    setSplash((s) => s + 1);
    playTone("success", sound);
    setMessage(t.garden.watered);
  }

  const lines = t.home.mascot;
  const full = g.placed.length >= GARDEN_SLOTS;

  return (
    <>
      <PageHeader title={t.garden.title} sub={t.garden.subtitle} art="garden" />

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
                  <Butterfly x={70} y={70} scale={0.7} />
                </>
              )}
              <path d={`M0 170 C 100 150, 300 190, 400 160 L400 200 L0 200 Z`} fill={groundA} />
            </svg>
            <button
              type="button"
              onClick={() => setMessage(lines[Math.floor(Math.random() * lines.length)])}
              className="absolute bottom-2 start-3 z-10 h-24 w-24 rounded-full sm:h-28 sm:w-28"
              aria-label={t.garden.talkToNabta}
            >
              <Nabta mood={night ? "sleeping" : "happy"} className="h-full w-full" />
            </button>
            <div className="absolute inset-x-0 bottom-0 flex justify-center">
              <GrowthStage level={level.level} className="h-48 w-48 sm:h-56 sm:w-56" label={`${level.name} — ${t.garden.levelOf(level.level)}`} />
            </div>
            {splash > 0 ? (
              <div key={splash} className="pointer-events-none absolute inset-0 flex items-start justify-center pt-6" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Droplets key={i} className="mx-1 h-6 w-6 animate-bounce text-sky" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
            ) : null}
          </div>
          {/* Plot grid */}
          <div className="p-3 sm:p-4" style={{ background: `linear-gradient(${groundA}, ${groundB})` }}>
            <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${GARDEN_COLS}, minmax(0, 1fr))` }} role="group" aria-label={t.garden.items}>
              {Array.from({ length: GARDEN_SLOTS }).map((_, slot) => {
                const placed = bySlot.get(slot);
                const def = placed ? GARDEN_ITEMS.find((i) => i.id === placed.item) : undefined;
                const selected = sel?.type === "placed" && placed?.uid === sel.uid;
                const target = !placed && sel !== null;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => onSlot(slot)}
                    data-testid={`slot-${slot}`}
                    aria-label={def ? `${def.name} — ${t.garden.slot(slot + 1)}` : `${t.garden.emptySlot} — ${t.garden.slot(slot + 1)}`}
                    aria-pressed={selected}
                    className={`relative aspect-square min-h-12 rounded-2xl transition ${
                      selected ? "bg-sun/70 ring-4 ring-sun" : target ? "bg-white/40 ring-2 ring-dashed ring-white" : placed ? "bg-white/10" : "bg-black/5 hover:bg-white/25"
                    }`}
                  >
                    {def ? <GardenItemArt def={def} className={`h-full w-full ${recentlyWatered(slot) ? "animate-bob" : ""}`} /> : null}
                  </button>
                );
              })}
            </div>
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
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-sky-soft p-3">
              <span className="flex items-center gap-2 font-bold">
                <Droplets className="h-6 w-6 text-sky" aria-hidden />
                {t.garden.water}: <Num value={g.water} />
              </span>
              <Button size="sm" onClick={water} disabled={!profile} className="whitespace-nowrap" data-testid="water-button">
                {t.garden.waterAction}
              </Button>
            </div>
            <p className="mt-2 text-xs text-ink-soft">{t.garden.rule}</p>
          </Panel>

          <div aria-live="polite" className="min-h-6 text-center font-bold text-leaf-deep" data-testid="garden-message">
            {message}
          </div>

          {sel?.type === "placed" ? (
            <Panel className="flex flex-wrap items-center gap-2">
              <p className="w-full text-sm font-bold">
                <Move className="me-1 inline h-4 w-4" aria-hidden />
                {t.garden.moveHint}
              </p>
              <Button
                size="sm"
                variant="danger"
                onClick={async () => {
                  if (profile) await update(profile.id, (p) => removeItem(p, sel.uid));
                  setSel(null);
                }}
              >
                <Trash2 className="h-4 w-4" aria-hidden />
                {t.garden.remove}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSel(null)}>
                <X className="h-4 w-4" aria-hidden />
                {t.garden.cancel}
              </Button>
            </Panel>
          ) : null}

          <Panel>
            <h2 className="text-lg text-leaf-deep">{t.garden.items}</h2>
            <p className="text-sm text-ink-soft">{full ? t.garden.full : t.garden.placeHint}</p>
            <ul className="mt-3 grid grid-cols-4 gap-2 xl:grid-cols-3">
              {GARDEN_ITEMS.map((item) => {
                const locked = item.unlockLevel > level.level;
                const active = sel?.type === "palette" && sel.itemId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={locked || !profile}
                      onClick={() => setSel(active ? null : { type: "palette", itemId: item.id })}
                      aria-pressed={active}
                      aria-label={locked ? `${item.name} — ${t.garden.locked(item.unlockLevel)}` : item.name}
                      title={locked ? t.garden.locked(item.unlockLevel) : item.name}
                      data-testid={`palette-${item.id}`}
                      className={`relative flex aspect-square w-full items-center justify-center rounded-2xl bg-mint/60 transition ${active ? "ring-4 ring-leaf" : ""} ${locked ? "opacity-50" : "hover:bg-mint"}`}
                    >
                      <GardenItemArt def={item} className="h-4/5 w-4/5" />
                      {locked ? (
                        <span className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white/50 text-xs font-bold">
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
    </>
  );
}
