"use client";
import { Minus, Plus, Trophy, Users } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { AVATARS, AVATAR_LABELS, Avatar } from "@/components/illustrations/Avatar";
import { Nabta } from "@/components/illustrations/Nabta";
import { Button } from "@/components/ui/Button";
import { CountdownRing } from "@/components/ui/CountdownRing";
import { Panel, Toggle } from "@/components/ui/misc";
import type { Question } from "@/content/schema";
import { sanitizeNickname } from "@/lib/profile";
import { playTone } from "@/lib/sound";
import { useApp } from "@/store/app";
import { optionClass } from "../games/play/common";
import { buildTurns, scoreboard, timerFor, type FamilyConfig, type Player, type PlayerAge } from "./familyLogic";

const CATS: { key: Question["category"]; label: string }[] = [
  { key: "prophets", label: "قصص الأنبياء" },
  { key: "quran", label: "القرآن" },
  { key: "prayer", label: "الصلاة" },
  { key: "pillars", label: "أركان الإسلام" },
  { key: "seerah", label: "السيرة" },
  { key: "adhkar", label: "الأذكار" },
  { key: "akhlaq", label: "الأخلاق" },
  { key: "safety", label: "الأمان" },
  { key: "general", label: "معلومات عامة" },
];
const AGES: { key: PlayerAge; label: string }[] = [
  { key: "seeds", label: "4–6" },
  { key: "buds", label: "7–9" },
  { key: "trees", label: "10–12" },
  { key: "fruits", label: "13–15" },
  { key: "adult", label: "كبير" },
];

const newPlayer = (n: number, unique = true): Player => ({ id: unique ? `p${n}-${Date.now()}` : `p${n}`, name: `لاعب ${n}`, avatar: AVATARS[(n - 1) % AVATARS.length], age: n === 1 ? "adult" : "buds", team: ((n - 1) % 2) as 0 | 1 });

export function FamilyChallenge({ questions, onFinished }: { questions: Question[]; onFinished?: () => void }) {
  const sound = useApp((s) => s.settings.sound);
  const availableCats = CATS.filter((c) => questions.some((q) => q.category === c.key));
  const [cfg, setCfg] = useState<FamilyConfig>({ players: [newPlayer(1, false), newPlayer(2, false)], mode: "individual", categories: availableCats.slice(0, 4).map((c) => c.key), rounds: 3, timer: null });
  const [phase, setPhase] = useState<"setup" | "handoff" | "question" | "final">("setup");
  const [turns, setTurns] = useState<ReturnType<typeof buildTurns>>([]);
  const [ti, setTi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [scores, setScores] = useState<Record<string, number>>({});
  const turn = turns[ti];
  const onEnd = useCallback(() => setTimedOut(true), []);
  const board = useMemo(() => scoreboard(cfg, scores), [cfg, scores]);

  const setPlayer = (id: string, patch: Partial<Player>) => setCfg((c) => ({ ...c, players: c.players.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

  function start() {
    const t = buildTurns(cfg, questions);
    setTurns(t);
    setTi(0);
    setScores({});
    setPicked(null);
    setTimedOut(false);
    setPhase(t.length ? "handoff" : "setup");
  }
  function answer(k: number) {
    if (picked !== null || timedOut || !turn) return;
    setPicked(k);
    const ok = k === turn.question.answerIndex;
    playTone(ok ? "success" : "try", sound);
    if (ok) setScores((s) => ({ ...s, [turn.player.id]: (s[turn.player.id] ?? 0) + 1 }));
  }
  function next() {
    if (ti + 1 >= turns.length) {
      setPhase("final");
      playTone("celebrate", sound);
      onFinished?.();
      return;
    }
    setTi(ti + 1);
    setPicked(null);
    setTimedOut(false);
    setPhase("handoff");
  }

  if (!availableCats.length) return <p className="font-bold">لا توجد أسئلة متاحة حالياً.</p>;

  if (phase === "setup")
    return (
      <div className="space-y-5">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl text-leaf-deep">
              <Users className="h-6 w-6" aria-hidden /> اللاعبون ({cfg.players.length})
            </h2>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" aria-label="إزالة لاعب" disabled={cfg.players.length <= 2} onClick={() => setCfg((c) => ({ ...c, players: c.players.slice(0, -1) }))}>
                <Minus className="h-5 w-5" aria-hidden />
              </Button>
              <Button size="sm" variant="secondary" aria-label="إضافة لاعب" disabled={cfg.players.length >= 6} onClick={() => setCfg((c) => ({ ...c, players: [...c.players, newPlayer(c.players.length + 1)] }))}>
                <Plus className="h-5 w-5" aria-hidden />
              </Button>
            </div>
          </div>
          <ul className="space-y-3">
            {cfg.players.map((p, idx) => (
              <li key={p.id} className="space-y-2 rounded-3xl bg-cream p-3">
                <div className="flex items-center gap-2">
                  <Avatar name={p.avatar} className="h-12 w-12 shrink-0" />
                  <label className="sr-only" htmlFor={`name-${p.id}`}>
                    اسم اللاعب {idx + 1}
                  </label>
                  <input id={`name-${p.id}`} value={p.name} maxLength={16} onChange={(e) => setPlayer(p.id, { name: sanitizeNickname(e.target.value) })} className="min-h-12 flex-1 rounded-2xl border-2 border-leaf/20 bg-white px-3 font-bold" />
                  {cfg.mode === "team" ? (
                    <button type="button" onClick={() => setPlayer(p.id, { team: p.team === 0 ? 1 : 0 })} className={`min-h-12 rounded-2xl px-3 font-bold text-white ${p.team === 0 ? "bg-leaf-strong" : "bg-[#3b8fd0]"}`}>
                      {p.team === 0 ? "أخضر" : "أزرق"}
                    </button>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-sm font-bold">العمر:</span>
                  {AGES.map((a) => (
                    <button key={a.key} type="button" aria-pressed={p.age === a.key} onClick={() => setPlayer(p.id, { age: a.key })} className={`min-h-10 rounded-full px-3 text-sm font-bold ${p.age === a.key ? "bg-leaf-deep text-white" : "bg-white"}`}>
                      {a.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1" role="group" aria-label={`صورة ${p.name}`}>
                  {AVATARS.map((a) => (
                    <button key={a} type="button" aria-label={AVATAR_LABELS[a]} aria-pressed={p.avatar === a} onClick={() => setPlayer(p.id, { avatar: a })} className={`h-10 w-10 rounded-full ${p.avatar === a ? "ring-4 ring-leaf" : ""}`}>
                      <Avatar name={a} className="h-full w-full" />
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
        <fieldset>
          <legend className="mb-2 font-bold">طريقة اللعب</legend>
          <div className="flex gap-2">
            {(["individual", "team"] as const).map((m) => (
              <button key={m} type="button" aria-pressed={cfg.mode === m} onClick={() => setCfg((c) => ({ ...c, mode: m }))} className={`min-h-12 flex-1 rounded-full font-bold ${cfg.mode === m ? "bg-leaf-strong text-white" : "bg-mint"}`}>
                {m === "individual" ? "فردي" : "فريقان"}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 font-bold">الفئات</legend>
          <div className="flex flex-wrap gap-2">
            {availableCats.map((c) => {
              const on = cfg.categories.includes(c.key);
              return (
                <button key={c.key} type="button" aria-pressed={on} onClick={() => setCfg((x) => ({ ...x, categories: on ? x.categories.filter((k) => k !== c.key) : [...x.categories, c.key] }))} className={`min-h-12 rounded-full px-4 font-bold ${on ? "bg-sun" : "bg-white ring-1 ring-leaf/20"}`}>
                  {c.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-bold">عدد الجولات:</span>
          {[1, 2, 3, 5].map((r) => (
            <button key={r} type="button" aria-pressed={cfg.rounds === r} onClick={() => setCfg((c) => ({ ...c, rounds: r }))} className={`min-h-12 min-w-12 rounded-full font-bold ${cfg.rounds === r ? "bg-leaf-strong text-white" : "bg-mint"}`}>
              {r}
            </button>
          ))}
        </div>
        <Toggle id="family-timer" checked={cfg.timer !== null} onChange={(v) => setCfg((c) => ({ ...c, timer: v ? 20 : null }))} label="مؤقت لكل سؤال" hint="20 ثانية، مع وقت إضافي تلقائي للأطفال الأصغر سناً." />
        <Button size="lg" className="w-full" onClick={start} disabled={cfg.categories.length === 0} data-testid="family-start">
          ابدؤوا التحدي!
        </Button>
      </div>
    );

  if (phase === "handoff" && turn)
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <p className="font-bold text-ink-soft">
          السؤال {ti + 1} من {turns.length}
        </p>
        <Avatar name={turn.player.avatar} className="h-28 w-28" />
        <h2 className="text-3xl text-leaf-deep" data-testid="turn-name">
          دور {turn.player.name}
        </h2>
        <p>مرّر الجهاز إلى {turn.player.name} ثم اضغط «جاهز».</p>
        <Button size="lg" onClick={() => setPhase("question")}>
          جاهز!
        </Button>
      </div>
    );

  if (phase === "question" && turn) {
    const answered = picked !== null || timedOut;
    const q = turn.question;
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Avatar name={turn.player.avatar} className="h-12 w-12" />
          <p className="flex-1 font-extrabold text-leaf-deep">{turn.player.name}</p>
          {cfg.timer ? <CountdownRing seconds={timerFor(cfg.timer, turn.player.age)} running={!answered} onEnd={onEnd} resetKey={ti} size={72} /> : null}
        </div>
        <p className="text-2xl font-extrabold leading-relaxed">{q.content}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {q.order.map((k) => (
            <button key={k} type="button" onClick={() => answer(k)} className={optionClass(answered && k === q.answerIndex ? "right" : picked === k ? "wrong" : answered ? "dim" : "idle")}>
              {q.options[k]}
            </button>
          ))}
        </div>
        {answered ? (
          <div className="space-y-3" aria-live="polite">
            <p className={`rounded-2xl p-4 font-bold ${picked === q.answerIndex ? "bg-mint" : "bg-[#FFF1E8]"}`}>
              {picked === q.answerIndex ? "إجابة صحيحة! " : "الإجابة الصحيحة باللون الأخضر. "}
              {q.explanation}
            </p>
            <ScoreStrip board={board} />
            <Button onClick={next}>{ti + 1 >= turns.length ? "النتائج" : "الدور التالي"}</Button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center" data-testid="family-final">
      <Nabta mood="celebrating" className="h-36 w-36" />
      <h2 className="text-3xl text-leaf-deep">أحسنتم جميعاً!</h2>
      <p className="font-bold text-ink-soft">الأجمل أننا تعلّمنا معاً.</p>
      <ol className="w-full max-w-sm space-y-2">
        {board.map((b, i) => (
          <li key={b.id} className={`flex items-center justify-between rounded-2xl px-4 py-3 font-extrabold ${i === 0 ? "bg-sun" : "bg-white"}`}>
            <span className="flex items-center gap-2">
              {i === 0 ? <Trophy className="h-5 w-5" aria-hidden /> : null}
              {b.name}
            </span>
            <span>{b.score}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={start}>العبوا مرة أخرى</Button>
        <Button variant="secondary" onClick={() => setPhase("setup")}>
          إعدادات جديدة
        </Button>
      </div>
    </div>
  );
}

function ScoreStrip({ board }: { board: { id: string; name: string; score: number }[] }) {
  return (
    <Panel className="flex flex-wrap gap-2 p-3">
      {board.map((b) => (
        <span key={b.id} className="rounded-full bg-cream px-3 py-1 text-sm font-bold">
          {b.name}: {b.score}
        </span>
      ))}
    </Panel>
  );
}
