"use client";
import { Play, Star, Volume2 } from "lucide-react";
import Link from "next/link";
import { ProgressBar } from "@/components/ui/misc";
import { useActiveProfile } from "@/store/app";
import { ADVENTURES, type AdventureId } from "../config";
import { completion, progressOf } from "../logic/progress";
import { PRIORITY } from "../services/audioQueue";
import { gameAudio } from "../services/gameAudio";
import { AdventureArt } from "./AdventureArt";

/** The five movement games as big illustrated cards in مدينة الألعاب. */
export function AdventureCards({
  available,
}: {
  available: Record<AdventureId, boolean>;
}) {
  const profile = useActiveProfile();
  const listen = (id: AdventureId) => {
    const m = ADVENTURES.find((a) => a.id === id)!;
    const audio = gameAudio();
    audio.unlock();
    audio.say(
      `card-${id}`,
      `${m.title}. ${m.tagline}`,
      PRIORITY.instruction,
      "card",
    );
  };
  return (
    <ul className="grid gap-5 md:grid-cols-2" data-testid="adventures">
      {ADVENTURES.map((m) => {
        const p = progressOf(profile, m.id);
        const started = p.completed.length > 0 || p.lastPlayedAt > 0;
        const open = available[m.id];
        return (
          <li
            key={m.id}
            className="relative overflow-hidden rounded-[2rem] shadow-[var(--shadow-soft)]"
            style={{ background: m.sky }}
            data-testid={`adventure-${m.id}`}
          >
            <AdventureArt id={m.id} animated className="h-44 w-full sm:h-52" />
            <div className="space-y-3 bg-white/85 p-4">
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <h3 className="text-2xl font-extrabold text-leaf-deep">
                    {m.title}
                  </h3>
                  <p className="text-ink-soft">{m.tagline}</p>
                </div>
                <button
                  type="button"
                  onClick={() => listen(m.id)}
                  aria-label={`اسمع: ${m.title}`}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sun text-ink shadow-[var(--shadow-soft)]"
                >
                  <Volume2 className="h-7 w-7" aria-hidden />
                </button>
              </div>
              {open ? (
                <>
                  <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink-soft">
                    <span className="rounded-full bg-mint px-3 py-1 text-leaf-deep">
                      المرحلة {Math.min(p.stage + 1, m.stages)} من {m.stages}
                    </span>
                    {p.bestScore > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1CC] px-3 py-1">
                        <Star
                          className="h-4 w-4 fill-[#FFD166] text-[#E0A800]"
                          aria-hidden
                        />{" "}
                        أفضل نتيجة {p.bestScore}
                      </span>
                    ) : null}
                  </div>
                  <ProgressBar
                    value={completion(p, m.stages)}
                    label={`تقدّم ${m.title}`}
                  />
                  <Link
                    href={`/games/play/${m.id}/${started ? "#continue" : ""}`}
                    className="flex min-h-16 items-center justify-center gap-2 rounded-full text-xl font-extrabold text-white"
                    style={{ background: m.strong }}
                    data-testid={`adventure-play-${m.id}`}
                  >
                    <Play className="h-7 w-7" aria-hidden />{" "}
                    {started ? "واصل اللعب" : "العب الآن"}
                  </Link>
                </>
              ) : (
                <p className="rounded-2xl bg-mint/70 p-3 text-center font-bold text-leaf-deep">
                  هذه اللعبة تنتظر مراجعة محتواها الديني قبل نشرها.
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Dashboard «واصل اللعب»: the last movement game played, straight back to the saved place. */
export function ContinueAdventure() {
  const profile = useActiveProfile();
  const last = profile?.lastAdventure;
  const meta = last ? ADVENTURES.find((a) => a.id === last.gameId) : undefined;
  if (!meta) return null;
  const p = progressOf(profile, meta.id);
  return (
    <Link
      href={`/games/play/${meta.id}/#continue`}
      className="mt-3 flex min-h-20 items-center gap-3 rounded-3xl p-3 font-bold shadow-[var(--shadow-soft)]"
      style={{ background: meta.sky }}
      data-testid="continue-adventure"
    >
      <AdventureArt
        id={meta.id}
        className="h-16 w-24 shrink-0 rounded-2xl bg-white/60"
      />
      <span className="flex-1">
        <span className="block text-lg text-leaf-deep">
          واصل اللعب: {meta.title}
        </span>
        <span className="block text-sm text-ink-soft">
          المرحلة {Math.min(p.stage + 1, meta.stages)} من {meta.stages} ·{" "}
          {profile?.points ?? 0} نقطة تعلّم
        </span>
      </span>
      <Play
        className="h-9 w-9 shrink-0"
        style={{ color: meta.color }}
        aria-hidden
      />
    </Link>
  );
}
