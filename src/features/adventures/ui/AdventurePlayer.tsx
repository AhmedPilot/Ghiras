"use client";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Droplets,
  Hand,
  Home,
  Music,
  Pause,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Avatar, avatarPortrait } from "@/components/illustrations/Avatar";
import { Nabta } from "@/components/illustrations/Nabta";
import { ProgressBar } from "@/components/ui/misc";
import type { AdventuresContent } from "@/content/schema";
import { useActiveProfile, useApp } from "@/store/app";
import { adventureById, type AdventureId } from "../config";
import {
  CHECKPOINT_SCHEMA_VERSION,
  type GameCheckpoint,
} from "../logic/checkpoint";
import {
  applyObjective,
  applyStageComplete,
  markTutorialDone,
  progressOf,
  type ObjectiveResult,
  type Reward,
} from "../logic/progress";
import { builtByStage } from "../logic/kindWorld";
import { skyAlbum } from "../logic/prayerSky";
import { stagesFor } from "../logic/stages";
import { PRIORITY } from "../services/audioQueue";
import {
  clearCheckpoint,
  loadCheckpoint,
  saveCheckpoint,
} from "../services/checkpointService";
import { gameAudio } from "../services/gameAudio";
import type { Bridge, Control } from "../scenes/bridge";
import { AdventureArt } from "./AdventureArt";
import { TutorialDemo } from "./TutorialDemo";
import { KindNeighbourhood, SkyAlbum } from "./WorldViews";

type Phase =
  | "intro"
  | "tutorial"
  | "loading"
  | "countdown"
  | "playing"
  | "paused"
  | "done";
type Hud = {
  score: number;
  progress: number;
  goal?: string;
  slots?: { filled: number; total: number };
};

const SAVE_EVERY_MS = 4000;
const newSession = () =>
  `s-${new Date().getTime().toString(36)}-${Math.floor(performance.now()).toString(36)}`;

/**
 * Hosts one movement game. React owns identity, saving, rewards and overlays; Phaser owns play.
 * Learning events are saved at once; positions are saved every few seconds, on pause, when the
 * page is hidden and when leaving. Rewards are shown only after they were written to storage.
 */
export function AdventurePlayer({
  gameId,
  content,
}: {
  gameId: AdventureId;
  content: AdventuresContent;
}) {
  const meta = adventureById(gameId)!;
  const profile = useActiveProfile();
  const ready = useApp((s) => s.ready);
  const settings = useApp((s) => s.settings);
  const updateSettings = useApp((s) => s.updateSettings);
  const updateProfileAtomic = useApp((s) => s.updateProfileAtomic);
  const stages = useMemo(() => stagesFor(gameId, content), [gameId, content]);
  const progress = progressOf(profile, gameId);
  const voice = settings.gameVoice !== false;
  const effects = settings.gameEffects !== false;
  const reducedMotion = settings.motion === "reduced";

  const [phase, setPhase] = useState<Phase>("intro");
  const [stageIndex, setStageIndex] = useState(0);
  const [hud, setHud] = useState<Hud>({ score: 0, progress: 0 });
  const [caption, setCaption] = useState<string | null>(null);
  const [count, setCount] = useState(3);
  const [result, setResult] = useState<{
    score: number;
    rewards: Reward[];
    saved: boolean;
    finished: boolean;
    /** What this run added to the child's world (حيّ الخير / سمائي). */
    world?: { line: string; highlight: string | null };
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [hasCheckpoint, setHasCheckpoint] = useState(false);

  const host = useRef<HTMLDivElement>(null);
  const game = useRef<import("phaser").Game | null>(null);
  const phaseRef = useRef<Phase>("intro");
  const session = useRef("");
  const revision = useRef(0);
  const pending = useRef<GameCheckpoint | null>(null);
  const profileId = profile?.id ?? null;
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const audio = gameAudio();
  useEffect(() => audio.configure({ voice, effects }), [audio, voice, effects]);
  // سباق الأخلاق: the daf rhythm plays only while the game is running (never in menus or when paused).
  const musicOn = !!meta.music && effects && settings.gameMusic !== false;
  useEffect(() => {
    if (phase === "playing" && musicOn) audio.startMusic();
    else audio.stopMusic();
  }, [audio, phase, musicOn]);
  useEffect(() => audio.onCaption((l) => setCaption(l?.text || null)), [audio]);

  // Is there a saved place in the furthest stage? (Shown as «واصل اللعب».)
  useEffect(() => {
    if (!profileId || !stages.length) return;
    let alive = true;
    void loadCheckpoint(
      profileId,
      gameId,
      stages[Math.min(progress.stage, stages.length - 1)].id,
    ).then((cp) => alive && setHasCheckpoint(!!cp));
    return () => {
      alive = false;
    };
  }, [profileId, gameId, stages, progress.stage]);

  const flush = useCallback(async () => {
    const cp = pending.current;
    if (!cp) return;
    pending.current = null;
    await saveCheckpoint(cp);
  }, []);

  const destroyGame = useCallback(() => {
    void flush();
    game.current?.destroy(true);
    game.current = null;
    audio.stopAll();
    if (process.env.NEXT_PUBLIC_TEST_HOOKS === "1")
      delete (window as unknown as { __adventure?: unknown }).__adventure;
  }, [audio, flush]);

  // Leaving the page (navigation, tab close, back button): save and stop all sound.
  useEffect(() => {
    const hide = () => {
      if (document.hidden && phaseRef.current === "playing") setPhase("paused");
      void flush();
    };
    const timer = window.setInterval(() => void flush(), SAVE_EVERY_MS);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", hide);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", hide);
      destroyGame();
    };
  }, [destroyGame, flush]);

  // Periodic position saves while playing.
  useEffect(() => {
    if (phase !== "playing") return;
    const t = window.setInterval(() => {
      const scene = game.current?.scene.getScene(gameId) as unknown as
        { saveNow?: () => void } | undefined;
      scene?.saveNow?.();
    }, SAVE_EVERY_MS);
    return () => window.clearInterval(t);
  }, [phase, gameId]);

  // Pause stops time inside the game; it is resumed after a short countdown so nothing surprises the child.
  useEffect(() => {
    const g = game.current;
    if (!g) return;
    const scene = g.scene.getScene(gameId);
    if (!scene) return;
    if (phase === "playing") scene.scene.resume();
    else if (phase === "paused" || phase === "countdown") {
      scene.scene.pause();
      audio.pauseAll();
      void flush();
    }
  }, [phase, gameId, audio, flush]);

  useEffect(() => {
    if (phase !== "countdown") return;
    const t = window.setTimeout(
      () => (count <= 1 ? setPhase("playing") : setCount((c) => c - 1)),
      reducedMotion ? 400 : 700,
    );
    return () => window.clearTimeout(t);
  }, [phase, count, reducedMotion]);

  const showToast = (text: string) => {
    setToast(text);
    window.setTimeout(
      () => setToast((cur) => (cur === text ? null : cur)),
      1800,
    );
  };

  async function start(index: number, opts: { resume: boolean }) {
    if (!profileId) return;
    audio.unlock();
    destroyGame();
    const stage = stages[index];
    setStageIndex(index);
    setResult(null);
    setPhase("loading");
    session.current = newSession();
    revision.current = 0;
    const cp = opts.resume
      ? await loadCheckpoint(profileId, gameId, stage.id)
      : null;
    if (!opts.resume) await clearCheckpoint(profileId, gameId, stage.id);
    const [Phaser, Scene] = await Promise.all([
      import("phaser"),
      import("../scenes/registry").then((m) => m.loadScene(gameId)),
    ]);
    if (!host.current) return;
    setHud({ score: cp?.score ?? 0, progress: 0 });

    const bridge: Bridge<unknown, Record<string, unknown>> = {
      content: content[gameId],
      stageIndex: index,
      stageId: stage.id,
      restore: cp?.state ?? null,
      restoreScore: cp?.score ?? 0,
      assisted: true,
      reducedMotion,
      avatarUrl: avatarPortrait(profile?.avatar),
      world: { completed: progress.completed, plays: progress.plays ?? 0 },
      say: (id, text, priority = PRIORITY.task, topic) =>
        audio.say(id, text, priority, topic),
      cancelTopic: (t) => audio.cancelTopic(t),
      effect: (n) => audio.effect(n),
      stopWater: () => audio.stopWater(),
      objective: (objectiveId: string, r: ObjectiveResult) => {
        void updateProfileAtomic(profileId, (p) => {
          const out = applyObjective(p, { gameId, objectiveId, result: r });
          return { profile: out.profile, result: out.rewards };
        }).then((res) => {
          const pts = res?.result.reduce((a, x) => a + x.points, 0) ?? 0;
          if (pts) showToast(`+${pts} نقاط تعلّم`);
        });
      },
      checkpoint: (state, score, objectiveId, completed, important) => {
        revision.current += 1;
        pending.current = {
          schemaVersion: CHECKPOINT_SCHEMA_VERSION,
          profileId,
          gameId,
          sessionId: session.current,
          stageId: stage.id,
          stageIndex: index,
          currentObjectiveId: objectiveId,
          score,
          completedObjectives: completed,
          worldSeed: `${gameId}:${stage.id}`,
          state,
          updatedAt: new Date().toISOString(),
          revision: revision.current,
        };
        if (important) void flush();
      },
      stageComplete: (score) => void finishStage(index, score),
      hud: (h) => setHud((cur) => ({ ...cur, ...h })),
      active: () => phaseRef.current === "playing",
    };
    // Less help once the objective is already shown independently (a returning child).
    const mastered = Object.entries(profile?.mastery ?? {}).filter(
      ([k, m]) =>
        k.startsWith(objectivePrefix(gameId)) &&
        (m.state === "independent" || m.state === "mastered"),
    ).length;
    bridge.assisted = mastered < 3 || index === 0;

    game.current = new Phaser.Game({
      type: Phaser.AUTO,
      parent: host.current,
      width: 960,
      height: 640,
      backgroundColor: meta.sky,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { antialias: true, roundPixels: false },
      fps: { target: 60, forceSetTimeOut: false },
      input: { touch: { capture: true }, keyboard: { capture: [] } },
      banner: false,
      audio: { noAudio: true },
      scene: [],
    });
    game.current.scene.add(
      gameId,
      Scene as unknown as Phaser.Types.Scenes.SceneType,
      true,
      { bridge },
    );
    setCount(3);
    // A restored moving game starts after a short, safe countdown.
    setPhase(cp && meta.controls !== "touch" ? "countdown" : "playing");
    if (cp)
      audio.say("resume", "مرحبًا بعودتك يا بطل، هيا نكمل", PRIORITY.resume);
  }

  async function finishStage(index: number, score: number) {
    if (!profileId) return;
    pending.current = null;
    const stage = stages[index];
    const before = progress.completed;
    const res = await updateProfileAtomic(profileId, (p) => {
      const out = applyStageComplete(p, {
        gameId,
        stageId: stage.id,
        stageIndex: index,
        totalStages: stages.length,
        score,
      });
      return { profile: out.profile, result: out };
    });
    if (res) await clearCheckpoint(profileId, gameId, stage.id);
    audio.effect("sparkle");
    setResult({
      score,
      rewards: res?.result.rewards ?? [],
      saved: !!res,
      finished: !!res?.result.gameFinished,
      world: res ? worldLine(stage.id, before) : undefined,
    });
    setPhase("done");
  }

  /** One line about what the finished run added to the child's own world. */
  function worldLine(
    stageId: string,
    before: string[],
  ): { line: string; highlight: string | null } | undefined {
    if (gameId === "good-deeds-runner") {
      const acts = content["good-deeds-runner"]?.activities ?? [];
      const b = builtByStage(acts, before, stageId);
      return b
        ? { line: `بنيت في حيّك: ${b.nameAr}`, highlight: b.activityId }
        : { line: "زرعت زهرة جديدة في حيّك", highlight: null };
    }
    if (gameId === "prayer-sky") {
      const c = content["prayer-sky"];
      if (!c) return undefined;
      const was = skyAlbum(c.prayers, before);
      const now = skyAlbum(c.prayers, [...before, stageId]);
      if (now.crescent && !was.crescent)
        return { line: "اكتمل الهلال في سمائك!", highlight: null };
      const brighter = now.stars.find(
        (s, i) => s.level > (was.stars[i]?.level ?? 0),
      );
      const name = c.prayers.find((p) => p.id === brighter?.prayerId)?.nameAr;
      return brighter && name
        ? {
            line: `أضاءت نجوم صلاة ${name} في سمائك`,
            highlight: brighter.prayerId,
          }
        : { line: "أضأت نجمتين جديدتين في سمائك", highlight: null };
    }
    return undefined;
  }

  const hasWorld =
    (gameId === "good-deeds-runner" && !!content["good-deeds-runner"]) ||
    (gameId === "prayer-sky" && !!content["prayer-sky"]);

  function worldView(highlight: string | null, className: string) {
    if (gameId === "good-deeds-runner" && content["good-deeds-runner"])
      return (
        <KindNeighbourhood
          activities={content["good-deeds-runner"].activities}
          completed={progress.completed}
          plays={progress.plays ?? 0}
          highlight={highlight}
          className={className}
        />
      );
    if (gameId === "prayer-sky" && content["prayer-sky"])
      return (
        <SkyAlbum
          prayers={content["prayer-sky"].prayers}
          completed={progress.completed}
          plays={progress.plays ?? 0}
          highlight={highlight}
          className={className}
        />
      );
    return null;
  }

  function beginFromIntro(resume: boolean) {
    audio.unlock();
    // The first stage not yet completed (new stages may have been added after the child finished the old ones).
    const firstOpen = stages.findIndex(
      (s) => !progress.completed.includes(s.id),
    );
    const index = resume
      ? Math.min(progress.stage, stages.length - 1)
      : firstOpen === -1
        ? 0
        : Math.min(Math.max(progress.stage, firstOpen), stages.length - 1);
    if (!progress.tutorialDone) {
      setStageIndex(index);
      setPhase("tutorial");
      audio.say(`${gameId}-intro`, meta.instructions, PRIORITY.instruction);
      return;
    }
    void start(index, { resume });
  }

  async function finishTutorial() {
    if (profileId)
      await updateProfileAtomic(profileId, (p) => ({
        profile: markTutorialDone(p, gameId),
        result: null,
      }));
    audio.cancelTopic("intro");
    void start(stageIndex, { resume: hasCheckpoint });
  }

  // Dashboard «واصل اللعب» links here with #continue: go straight to the saved place.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (
      autoStarted.current ||
      !ready ||
      !profileId ||
      !stages.length ||
      typeof window === "undefined" ||
      window.location.hash !== "#continue"
    )
      return;
    autoStarted.current = true;
    history.replaceState(null, "", window.location.pathname);
    window.setTimeout(() => {
      if (progress.tutorialDone)
        void start(Math.min(progress.stage, stages.length - 1), {
          resume: true,
        });
      else beginFromIntro(true);
    }, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once when the profile is ready
  }, [ready, profileId, stages.length]);

  const send = (c: Control) => game.current?.events.emit("control", c);
  const toggleSound = () =>
    void updateSettings({
      gameVoice: !(voice && effects),
      gameEffects: !(voice && effects),
    });
  const replayInstruction = () => {
    audio.unlock();
    audio.say(
      `${gameId}-intro-${new Date().getTime()}`,
      meta.instructions,
      PRIORITY.instruction,
      "intro",
    );
  };

  if (!ready)
    return <div className="h-80 animate-pulse rounded-[2rem] bg-white/60" />;
  if (!content[gameId] || !stages.length)
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] bg-white p-6 text-center shadow-[var(--shadow-soft)]">
        <AdventureArt id={gameId} className="mx-auto h-40 w-full max-w-sm" />
        <h1 className="mt-4 text-2xl text-leaf-deep">{meta.title}</h1>
        <p className="mt-2 font-bold text-ink-soft">
          هذه اللعبة تنتظر مراجعة مختص قبل أن تظهر في النسخة العامة.
        </p>
        <Link
          href="/games/"
          className="mt-4 inline-flex min-h-14 items-center gap-2 rounded-full bg-leaf-strong px-6 text-lg font-extrabold text-white"
        >
          <Home className="h-6 w-6" aria-hidden /> العودة للمدينة
        </Link>
      </div>
    );

  const total = stages.length;
  const stage = stages[stageIndex];
  const inGame =
    phase === "loading" ||
    phase === "countdown" ||
    phase === "playing" ||
    phase === "paused" ||
    phase === "done";

  return (
    <div
      className="mx-auto max-w-5xl space-y-3"
      data-testid="adventure"
      data-phase={phase}
      data-stage={stage?.id}
    >
      {phase === "intro" || phase === "tutorial" ? (
        <section
          className="overflow-hidden rounded-[2.5rem] shadow-[var(--shadow-soft)]"
          style={{ background: meta.sky }}
        >
          <div className="grid items-center gap-4 p-5 sm:grid-cols-[1.1fr_1fr] sm:p-8">
            {progress.plays && hasWorld ? (
              <figure className="space-y-1" data-testid="adv-world">
                {worldView(null, "h-48 w-full rounded-3xl sm:h-64")}
                <figcaption className="text-center text-sm font-bold text-ink-soft">
                  {gameId === "good-deeds-runner"
                    ? "حيّك يكبر مع كل خير تفعله، وكل جولة تزرع زهرة"
                    : "سمائي: كل صلاة تتعلّمها تضيء نجومها"}
                </figcaption>
              </figure>
            ) : (
              <AdventureArt
                id={gameId}
                animated
                className="h-48 w-full sm:h-64"
              />
            )}
            <div className="space-y-4">
              <h1 className="text-3xl text-leaf-deep sm:text-4xl">
                {meta.title}
              </h1>
              <p className="text-lg font-bold text-ink">{meta.tagline}</p>
              <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-ink-soft">
                {profile ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-white py-1 pe-3 ps-1 text-leaf-deep">
                    <Avatar name={profile.avatar} className="h-9 w-9" />
                    {profile.nickname}
                  </span>
                ) : null}
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1"
                  data-testid="adv-level"
                >
                  المرحلة {Math.min(progress.stage + 1, total)} من {total}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1"
                  data-testid="adv-best"
                >
                  <Star className="h-4 w-4 text-[#E0A800]" aria-hidden />{" "}
                  {progress.bestScore}
                </span>
              </div>
              <ProgressBar
                value={progress.completed.length / total}
                label="المراحل المكتملة"
              />
              <div className="flex flex-wrap gap-3">
                {progress.completed.length || hasCheckpoint ? (
                  <button
                    type="button"
                    onClick={() => beginFromIntro(true)}
                    className="inline-flex min-h-16 items-center gap-3 rounded-full bg-leaf-strong px-7 text-xl font-extrabold text-white shadow-[var(--shadow-pop)]"
                    data-testid="adv-continue"
                  >
                    <Play className="h-7 w-7" aria-hidden /> واصل اللعب
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => beginFromIntro(false)}
                    className="inline-flex min-h-16 items-center gap-3 rounded-full bg-leaf-strong px-7 text-xl font-extrabold text-white shadow-[var(--shadow-pop)]"
                    data-testid="adv-play"
                  >
                    <Play className="h-7 w-7" aria-hidden /> العب الآن
                  </button>
                )}
                <button
                  type="button"
                  onClick={replayInstruction}
                  className="inline-flex min-h-16 items-center gap-2 rounded-full bg-white px-5 text-lg font-extrabold text-leaf-deep shadow-[var(--shadow-soft)]"
                  data-testid="adv-listen"
                >
                  <Volume2 className="h-7 w-7" aria-hidden /> اسمع التعليمات
                </button>
              </div>
            </div>
          </div>
          {phase === "tutorial" ? (
            <div
              className="space-y-4 bg-white/80 p-5 text-center"
              data-testid="adv-tutorial"
            >
              <TutorialDemo controls={meta.controls} />
              <button
                type="button"
                onClick={() => void finishTutorial()}
                className="mx-auto inline-flex min-h-16 items-center gap-3 rounded-full bg-sun px-8 text-xl font-extrabold text-ink shadow-[0_4px_0_0_#d9a93a]"
                data-testid="adv-tutorial-go"
              >
                <Check className="h-7 w-7" aria-hidden /> متابعة
              </button>
            </div>
          ) : (
            <StageChooser
              stages={stages}
              completed={progress.completed}
              unlocked={progress.stage}
              onPick={(i) => void start(i, { resume: false })}
            />
          )}
        </section>
      ) : null}

      {inGame ? (
        <>
          <div className="flex items-center gap-2" data-testid="adv-hud">
            <button
              type="button"
              onClick={() =>
                setPhase(phase === "paused" ? "countdown" : "paused")
              }
              disabled={phase === "done" || phase === "loading"}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-leaf-deep shadow-[var(--shadow-soft)]"
              aria-label={phase === "paused" ? "متابعة" : "إيقاف مؤقت"}
              data-testid="adv-pause"
            >
              {phase === "paused" ? (
                <Play className="h-7 w-7" aria-hidden />
              ) : (
                <Pause className="h-7 w-7" aria-hidden />
              )}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-leaf-deep shadow-[var(--shadow-soft)]"
              aria-label={voice && effects ? "إيقاف الصوت" : "تشغيل الصوت"}
              aria-pressed={voice && effects}
              data-testid="adv-sound"
            >
              {voice && effects ? (
                <Volume2 className="h-7 w-7" aria-hidden />
              ) : (
                <VolumeX className="h-7 w-7" aria-hidden />
              )}
            </button>
            {meta.music ? (
              <button
                type="button"
                onClick={() =>
                  void updateSettings({ gameMusic: settings.gameMusic === false })
                }
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full shadow-[var(--shadow-soft)] ${musicOn ? "bg-sun text-ink" : "bg-white text-ink-soft"}`}
                aria-label={musicOn ? "إيقاف الإيقاع" : "تشغيل الإيقاع"}
                aria-pressed={musicOn}
                data-testid="adv-music"
              >
                <Music className="h-7 w-7" aria-hidden />
              </button>
            ) : null}
            <button
              type="button"
              onClick={replayInstruction}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sky-soft text-leaf-deep shadow-[var(--shadow-soft)]"
              aria-label="اسمع التعليمات"
              data-testid="adv-replay-voice"
            >
              <Hand className="h-7 w-7" aria-hidden />
            </button>
            <div className="min-w-0 flex-1 rounded-full bg-white px-4 py-2 shadow-[var(--shadow-soft)]">
              <ProgressBar value={hud.progress} label="تقدم المرحلة" />
            </div>
            {hud.goal ? (
              <span
                className="flex h-14 min-w-14 items-center justify-center rounded-full bg-sun px-3 text-2xl font-extrabold text-ink shadow-[var(--shadow-soft)]"
                aria-label={`الهدف ${hud.goal}`}
                data-testid="adv-goal"
              >
                {hud.goal}
              </span>
            ) : null}
            <span
              className="flex h-14 items-center gap-1 rounded-full bg-white px-3 text-lg font-extrabold text-ink shadow-[var(--shadow-soft)]"
              data-testid="adv-score"
            >
              <Star className="h-5 w-5 text-[#E0A800]" aria-hidden />{" "}
              {hud.score}
            </span>
          </div>
          {hud.slots ? (
            <div
              className="flex justify-center gap-2"
              aria-label={`${hud.slots.filled} من ${hud.slots.total}`}
              data-testid="adv-slots"
            >
              {Array.from({ length: hud.slots.total }, (_, i) => (
                <Star
                  key={i}
                  className={`h-12 w-12 ${i < hud.slots!.filled ? "fill-[#FFD166] text-[#E0A800]" : "text-ink-soft/40"}`}
                  aria-hidden
                />
              ))}
            </div>
          ) : null}

          <div
            className="relative overflow-hidden rounded-[2rem] shadow-[var(--shadow-soft)]"
            style={{ touchAction: "none", background: meta.sky }}
          >
            <div
              ref={host}
              dir="ltr"
              className="mx-auto aspect-[3/2] w-full max-w-[calc(68vh*1.5)] select-none"
              data-testid="adv-canvas"
            />
            {caption ? (
              <p
                className="pointer-events-none absolute inset-x-3 bottom-3 mx-auto w-fit max-w-[95%] rounded-2xl bg-white/90 px-4 py-2 text-center text-lg font-extrabold text-leaf-deep shadow"
                aria-live="polite"
                data-testid="adv-caption"
              >
                <Volume2 className="me-1 inline h-5 w-5" aria-hidden />{" "}
                {caption}
              </p>
            ) : null}
            {toast ? (
              <p className="pointer-events-none absolute end-3 top-3 animate-[toast-in_.3s_ease-out] rounded-full bg-sun px-4 py-2 font-extrabold text-ink">
                {toast}
              </p>
            ) : null}
            {phase === "loading" ? (
              <Overlay>
                <Nabta mood="happy" className="h-28 w-28" />
              </Overlay>
            ) : null}
            {phase === "countdown" ? (
              <Overlay>
                <span
                  className="text-8xl font-extrabold text-white drop-shadow"
                  data-testid="adv-countdown"
                >
                  {Math.max(count, 1)}
                </span>
              </Overlay>
            ) : null}
            {phase === "paused" ? (
              <Overlay>
                <div
                  className="flex flex-wrap items-center justify-center gap-3"
                  data-testid="adv-paused"
                >
                  <BigAction
                    onClick={() => setPhase("countdown")}
                    icon={<Play className="h-8 w-8" aria-hidden />}
                    label="متابعة"
                    primary
                    testId="adv-resume"
                  />
                  <BigAction
                    onClick={() => void start(stageIndex, { resume: false })}
                    icon={<RotateCcw className="h-8 w-8" aria-hidden />}
                    label="إعادة المرحلة"
                    testId="adv-restart"
                  />
                  <BigLink
                    href="/games/"
                    icon={<Home className="h-8 w-8" aria-hidden />}
                    label="العودة للمدينة"
                  />
                </div>
              </Overlay>
            ) : null}
            {phase === "done" && result ? (
              <Overlay>
                <div
                  className="flex max-w-md flex-col items-center gap-3 rounded-[2rem] bg-white p-5 text-center"
                  data-testid="adv-done"
                >
                  <div className="flex items-end gap-2">
                    {profile ? (
                      <Avatar
                        name={profile.avatar}
                        className="h-20 w-20 drop-shadow"
                      />
                    ) : null}
                    {result.world ? null : (
                      <Nabta mood="celebrating" className="h-24 w-24" />
                    )}
                  </div>
                  {profile ? (
                    <p className="text-xl font-extrabold text-leaf-deep">
                      أحسنت يا {profile.nickname}!
                    </p>
                  ) : null}
                  <p className="flex items-center gap-2 text-2xl font-extrabold text-leaf-deep">
                    <Star
                      className="h-8 w-8 fill-[#FFD166] text-[#E0A800]"
                      aria-hidden
                    />{" "}
                    {result.score}
                  </p>
                  {result.world ? (
                    <div className="w-full space-y-1" data-testid="adv-world-done">
                      {worldView(
                        result.world.highlight,
                        "mx-auto h-20 w-full max-w-xs rounded-2xl sm:h-28",
                      )}
                      <p className="font-extrabold text-leaf-deep">
                        {result.world.line}
                      </p>
                    </div>
                  ) : null}
                  {result.saved ? (
                    result.rewards.length ? (
                      <p
                        className="flex items-center gap-2 font-extrabold text-ink"
                        data-testid="adv-reward"
                      >
                        +{result.rewards.reduce((a, r) => a + r.points, 0)} نقاط
                        تعلّم{" "}
                        <Droplets className="h-6 w-6 text-sky" aria-hidden />{" "}
                        وماء لحديقتك
                      </p>
                    ) : (
                      <p
                        className="font-bold text-ink-soft"
                        data-testid="adv-no-reward"
                      >
                        لعبتها من قبل: نقاطك محفوظة، والعب للمتعة!
                      </p>
                    )
                  ) : (
                    <p className="font-bold text-[#B83227]">
                      لم نستطع حفظ التقدم على هذا الجهاز. حاول مرة أخرى.
                    </p>
                  )}
                  <div className="flex flex-wrap justify-center gap-2">
                    {stageIndex + 1 < total ? (
                      <BigAction
                        onClick={() =>
                          void start(stageIndex + 1, { resume: false })
                        }
                        icon={<ArrowLeft className="h-8 w-8" aria-hidden />}
                        label="متابعة"
                        primary
                        testId="adv-next"
                      />
                    ) : null}
                    <BigAction
                      onClick={() => void start(stageIndex, { resume: false })}
                      icon={<RotateCcw className="h-8 w-8" aria-hidden />}
                      label="إعادة المرحلة"
                      testId="adv-again"
                    />
                    <BigLink
                      href="/games/"
                      icon={<Home className="h-8 w-8" aria-hidden />}
                      label="العودة للمدينة"
                    />
                  </div>
                </div>
              </Overlay>
            ) : null}
          </div>
          <Controls kind={meta.controls} send={send} />
        </>
      ) : null}
    </div>
  );
}

const objectivePrefix = (id: AdventureId) =>
  ({
    "quran-journey": "quran.parts",
    "mosque-maze": "prayer.times.",
    "good-deeds-runner": "akhlaq.",
    "prayer-sky": "prayer.rakahs.",
    "wudu-hero": "wudu.",
  })[id];

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex overflow-y-auto bg-leaf-deep/45 p-4">
      {/* m-auto centres the card but lets a tall card scroll from its top on small screens. */}
      <div className="m-auto">{children}</div>
    </div>
  );
}

function BigAction({
  onClick,
  icon,
  label,
  primary,
  testId,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  primary?: boolean;
  testId?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      className={`inline-flex min-h-16 items-center gap-2 rounded-full px-6 text-lg font-extrabold shadow-[var(--shadow-soft)] ${primary ? "bg-leaf-strong text-white" : "bg-white text-leaf-deep"}`}
    >
      {icon} {label}
    </button>
  );
}

function BigLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-16 items-center gap-2 rounded-full bg-white px-6 text-lg font-extrabold text-leaf-deep shadow-[var(--shadow-soft)]"
      data-testid="adv-city"
    >
      {icon} {label}
    </Link>
  );
}

function StageChooser({
  stages,
  completed,
  unlocked,
  onPick,
}: {
  stages: { id: string; label: string }[];
  completed: string[];
  unlocked: number;
  onPick: (i: number) => void;
}) {
  return (
    <div className="bg-white/70 p-4">
      <ol className="flex flex-wrap justify-center gap-2" aria-label="المراحل">
        {stages.map((s, i) => {
          const done = completed.includes(s.id);
          const open = i <= unlocked || done;
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={!open}
                onClick={() => onPick(i)}
                aria-label={`المرحلة ${i + 1}: ${s.label}${done ? " (مكتملة)" : open ? "" : " (مقفلة)"}`}
                data-testid={`adv-stage-${i}`}
                className={`flex h-14 w-14 items-center justify-center rounded-full text-xl font-extrabold shadow-[var(--shadow-soft)] ${done ? "bg-leaf-strong text-white" : open ? "bg-sun text-ink" : "bg-white/60 text-ink-soft/50"}`}
              >
                {done ? <Check className="h-7 w-7" aria-hidden /> : i + 1}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Controls({
  kind,
  send,
}: {
  kind: "arrows" | "lanes" | "fly" | "touch";
  send: (c: Control) => void;
}) {
  const pad =
    "flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-leaf-deep shadow-[var(--shadow-soft)] active:bg-mint sm:h-[72px] sm:w-[72px]";
  const press = (c: Control) => ({
    onPointerDown: (e: React.PointerEvent) => (e.preventDefault(), send(c)),
    onPointerUp: () => kind !== "arrows" && send("release"),
    onPointerLeave: () => kind !== "arrows" && send("release"),
  });
  if (kind === "touch")
    // Accessible alternative to dragging: open/close the tap, and hold to wash the glowing area.
    return (
      <div
        className="flex items-center justify-center gap-3 pb-2"
        data-testid="adv-controls"
      >
        <button
          type="button"
          className={`${pad} w-auto px-5 text-lg font-extrabold`}
          aria-label="افتح أو أغلق الصنبور"
          {...press("up")}
          data-testid="adv-tap"
        >
          <Droplets className="h-8 w-8" aria-hidden /> الصنبور
        </button>
        <button
          type="button"
          className={`${pad} w-auto px-5 text-lg font-extrabold`}
          aria-label="اضغط مطوّلًا لتغسل الجزء المضيء"
          {...press("action")}
          data-testid="adv-wash"
        >
          <Hand className="h-8 w-8" aria-hidden /> اغسل
        </button>
      </div>
    );
  if (kind === "lanes")
    return (
      <div
        className="flex items-center justify-center gap-3 pb-2"
        data-testid="adv-controls"
      >
        <button
          type="button"
          className={pad}
          aria-label="يمين"
          {...press("right")}
        >
          <ArrowRight className="h-9 w-9" aria-hidden />
        </button>
        <button
          type="button"
          className={pad}
          aria-label="اقفز"
          {...press("up")}
        >
          <ArrowUp className="h-9 w-9" aria-hidden />
        </button>
        <button
          type="button"
          className={pad}
          aria-label="ساعد"
          {...press("action")}
        >
          <Hand className="h-9 w-9" aria-hidden />
        </button>
        <button
          type="button"
          className={pad}
          aria-label="انزلق"
          {...press("down")}
        >
          <ArrowDown className="h-9 w-9" aria-hidden />
        </button>
        <button
          type="button"
          className={pad}
          aria-label="يسار"
          {...press("left")}
        >
          <ArrowLeft className="h-9 w-9" aria-hidden />
        </button>
      </div>
    );
  return (
    <div
      className="grid w-fit grid-cols-3 gap-2 justify-self-center pb-2 [margin-inline:auto]"
      data-testid="adv-controls"
    >
      <span />
      <button type="button" className={pad} aria-label="أعلى" {...press("up")}>
        <ArrowUp className="h-9 w-9" aria-hidden />
      </button>
      <span />
      <button
        type="button"
        className={pad}
        aria-label="يمين"
        {...press("right")}
      >
        <ArrowRight className="h-9 w-9" aria-hidden />
      </button>
      <span className="flex items-center justify-center">
        <Nabta mood="happy" className="h-12 w-12" animated={false} />
      </span>
      <button
        type="button"
        className={pad}
        aria-label="يسار"
        {...press("left")}
      >
        <ArrowLeft className="h-9 w-9" aria-hidden />
      </button>
      <span />
      <button
        type="button"
        className={pad}
        aria-label="أسفل"
        {...press("down")}
      >
        <ArrowDown className="h-9 w-9" aria-hidden />
      </button>
      <span />
    </div>
  );
}
