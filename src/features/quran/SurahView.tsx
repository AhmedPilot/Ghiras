"use client";
import { BookmarkPlus, Check, ChevronLeft, ChevronRight, Eye, EyeOff, Repeat, VolumeX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Nabta } from "@/components/illustrations/Nabta";
import { Button } from "@/components/ui/Button";
import { FavoriteButton, Panel, ReviewBadge } from "@/components/ui/misc";
import type { QuranSurah, SurahNotes } from "@/content/schema";
import { emptySurahProgress, review } from "@/lib/spaced";
import { playTone } from "@/lib/sound";
import { useActiveProfile, useApp } from "@/store/app";
import { seededRandom } from "@/lib/challenges";
import { buildMissingWord, type SimilarPair } from "./quranUtils";

type Mode = "read" | "memorize" | "exercise" | "meanings" | "review";
const MODES: { key: Mode; label: string }[] = [
  { key: "read", label: "قراءة" },
  { key: "memorize", label: "حفظ" },
  { key: "exercise", label: "تمارين" },
  { key: "meanings", label: "معاني" },
  { key: "review", label: "مراجعة" },
];

function AyahNumber({ n }: { n: number }) {
  return (
    <span className="mx-1 inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-sun bg-[#FFF8E1] align-middle font-[family-name:var(--font-display)] text-sm font-bold text-leaf-deep" aria-label={`الآية ${n}`}>
      {n}
    </span>
  );
}

export function SurahView({ surah, notes, basmala, similar, verified }: { surah: QuranSurah; notes: SurahNotes | null; basmala: string | null; similar: SimilarPair[]; verified: boolean }) {
  const profile = useActiveProfile();
  const update = useApp((s) => s.updateProfile);
  const award = useApp((s) => s.award);
  const addRecent = useApp((s) => s.addRecent);
  const sound = useApp((s) => s.settings.sound);
  const [mode, setMode] = useState<Mode>("read");
  const [current, setCurrent] = useState(1);
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const [repeatTarget, setRepeatTarget] = useState(3);
  const [repeatCount, setRepeatCount] = useState(0);
  const [range, setRange] = useState<[number, number]>([1, Math.min(3, surah.ayahCount)]);
  const [exSeed, setExSeed] = useState(0);
  const [exAnswer, setExAnswer] = useState<string | null>(null);
  const href = `/quran/${surah.number}/`;
  const key = String(surah.number);
  const progress = profile?.quran[key] ?? emptySurahProgress();

  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("mode");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- static export: query string is only readable on the client
    if (m && MODES.some((x) => x.key === m)) setMode(m as Mode);
  }, []);
  useEffect(() => {
    void addRecent({ key: `quran:${surah.number}`, title: `سورة ${surah.nameAr}`, href });
  }, [addRecent, surah, href]);

  const exercise = useMemo(() => {
    const rand = seededRandom(exSeed * 9301 + surah.number * 49297);
    const ayahN = 1 + Math.floor(rand() * surah.ayahCount);
    return { ayahN, ...buildMissingWord(surah, ayahN, rand) };
  }, [exSeed, surah]);

  async function setProgress(fn: (p: typeof progress) => typeof progress) {
    if (!profile) return;
    await update(profile.id, (p) => ({ ...p, quran: { ...p.quran, [key]: fn(p.quran[key] ?? emptySurahProgress()) } }));
  }

  async function toggleMemorized(n: number) {
    const has = progress.memorized.includes(n);
    const nextList = has ? progress.memorized.filter((x) => x !== n) : [...progress.memorized, n].sort((a, b) => a - b);
    await setProgress((p) => ({ ...p, memorized: nextList, dueAt: p.dueAt ?? Date.now() }));
    if (!has && nextList.length === surah.ayahCount) {
      await award({ key: `quran:memorized:${surah.number}`, kind: "milestone", title: `سورة ${surah.nameAr}`, href });
    }
  }

  async function finishReading() {
    await setProgress((p) => ({ ...p, readComplete: true }));
    await award({ key: `quran:read:${surah.number}`, kind: "lesson", title: `سورة ${surah.nameAr}`, href });
  }


  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl text-leaf-deep">سورة {surah.nameAr}</h1>
          <p className="text-ink-soft">
            {surah.ayahCount} آيات • {surah.revelation === "meccan" ? "مكية" : "مدنية"} • حفظت {progress.memorized.length}
          </p>
          {!verified ? <ReviewBadge status="pending_review" className="mt-1" /> : null}
        </div>
        <FavoriteButton itemKey={`surah:${surah.number}`} title={`سورة ${surah.nameAr}`} href={href} />
      </div>

      <div role="tablist" aria-label="أوضاع التعلم" className="flex gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-[var(--shadow-soft)]">
        {MODES.map((m) => (
          <button
            key={m.key}
            role="tab"
            type="button"
            aria-selected={mode === m.key}
            onClick={() => setMode(m.key)}
            className={`min-h-12 flex-1 whitespace-nowrap rounded-full px-4 font-bold ${mode === m.key ? "bg-leaf-strong text-white" : "text-ink-soft hover:bg-mint"}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <p className="flex items-center gap-2 rounded-2xl bg-white/70 px-4 py-2 text-sm text-ink-soft">
        <VolumeX className="h-4 w-4 shrink-0" aria-hidden />
        التلاوة الصوتية غير متاحة حالياً بانتظار تلاوات بشرية موثّقة ومرخّصة. استمع من معلمك أو أحد والديك.
      </p>

      {mode === "read" && (
        <Panel as="section" className="space-y-4">
          {basmala ? <p className="quran-text text-center text-leaf-deep" lang="ar">{basmala}</p> : null}
          <div className="quran-text text-center leading-[2.6]" lang="ar">
            {surah.ayahs.map((a) => (
              <span key={a.n}>
                <button
                  type="button"
                  onClick={() => setCurrent(a.n)}
                  className={`rounded-xl px-1 transition ${current === a.n ? "bg-sun/40" : "hover:bg-mint"}`}
                  aria-label={`الآية ${a.n}`}
                  aria-pressed={current === a.n}
                >
                  {a.text}
                </button>
                <AyahNumber n={a.n} />{" "}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-leaf/10 pt-4">
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => setCurrent((c) => Math.max(1, c - 1))} disabled={current === 1} aria-label="الآية السابقة">
                <ChevronRight className="h-5 w-5" aria-hidden />
              </Button>
              <span className="flex min-h-12 items-center font-bold">الآية {current}</span>
              <Button variant="secondary" size="sm" onClick={() => setCurrent((c) => Math.min(surah.ayahCount, c + 1))} disabled={current === surah.ayahCount} aria-label="الآية التالية">
                <ChevronLeft className="h-5 w-5" aria-hidden />
              </Button>
            </div>
            <div className="flex gap-2">
              <FavoriteButton itemKey={`surah:${surah.number}:${current}`} title={`سورة ${surah.nameAr} — آية ${current}`} href={href} />
              <Button size="sm" onClick={finishReading} disabled={!profile} data-testid="finish-reading">
                <Check className="h-5 w-5" aria-hidden /> أتممت القراءة
              </Button>
            </div>
          </div>
        </Panel>
      )}

      {mode === "memorize" && (
        <Panel as="section" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold">التكرار:</span>
            {[3, 5, 7, 10].map((n) => (
              <button key={n} type="button" aria-pressed={repeatTarget === n} onClick={() => { setRepeatTarget(n); setRepeatCount(0); }} className={`min-h-12 min-w-12 rounded-full font-bold ${repeatTarget === n ? "bg-leaf-strong text-white" : "bg-mint"}`}>
                {n}
              </button>
            ))}
            <label className="ms-auto flex items-center gap-1 text-sm font-bold">
              من
              <select className="min-h-12 rounded-xl border-2 border-leaf/20 bg-cream px-2" value={range[0]} onChange={(e) => { const v = +e.target.value; setRange([v, Math.max(v, range[1])]); setRepeatCount(0); }}>
                {surah.ayahs.map((a) => <option key={a.n} value={a.n}>{a.n}</option>)}
              </select>
              إلى
              <select className="min-h-12 rounded-xl border-2 border-leaf/20 bg-cream px-2" value={range[1]} onChange={(e) => { const v = +e.target.value; setRange([Math.min(range[0], v), v]); setRepeatCount(0); }}>
                {surah.ayahs.map((a) => <option key={a.n} value={a.n}>{a.n}</option>)}
              </select>
            </label>
          </div>
          <ul className="space-y-3">
            {surah.ayahs.filter((a) => a.n >= range[0] && a.n <= range[1]).map((a) => {
              const isHidden = hidden.has(a.n);
              const mem = progress.memorized.includes(a.n);
              return (
                <li key={a.n} className="rounded-3xl bg-cream p-4">
                  <div className="quran-text text-center" lang="ar">
                    {isHidden ? <span className="block rounded-2xl bg-leaf/10 py-4 text-base font-bold text-ink-soft" style={{ fontFamily: "var(--font-body)" }}>الآية مخفية — حاول أن تتذكرها</span> : <>{a.text} <AyahNumber n={a.n} /></>}
                  </div>
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setHidden((h) => { const c = new Set(h); if (c.has(a.n)) c.delete(a.n); else c.add(a.n); return c; })}>
                      {isHidden ? <Eye className="h-5 w-5" aria-hidden /> : <EyeOff className="h-5 w-5" aria-hidden />}
                      {isHidden ? "أظهر" : "أخفِ"}
                    </Button>
                    <Button size="sm" variant={mem ? "primary" : "soft"} onClick={() => toggleMemorized(a.n)} disabled={!profile} aria-pressed={mem}>
                      <Check className="h-5 w-5" aria-hidden /> {mem ? "حفظتها" : "حفظتها؟"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-col items-center gap-2 rounded-3xl bg-sky-soft p-4 text-center">
            <p className="font-bold">اقرأ الآيات المختارة بصوتك، واضغط بعد كل مرة:</p>
            <button
              type="button"
              onClick={() => { const n = repeatCount + 1; setRepeatCount(n); playTone(n >= repeatTarget ? "success" : "tap", sound); }}
              className="relative flex h-28 w-28 items-center justify-center rounded-full bg-white text-3xl font-extrabold text-leaf-deep shadow-[var(--shadow-soft)]"
              aria-label={`عدد مرات التكرار ${repeatCount} من ${repeatTarget}`}
            >
              <Repeat className="absolute top-3 h-5 w-5 text-sky" aria-hidden />
              {repeatCount}/{repeatTarget}
            </button>
            {repeatCount >= repeatTarget ? <p className="font-bold text-leaf-deep">ما شاء الله! أكملت التكرار.</p> : null}
            <Button size="sm" variant="ghost" onClick={() => setRepeatCount(0)}>ابدأ العد من جديد</Button>
          </div>
        </Panel>
      )}

      {mode === "exercise" && exercise.words ? (
        <Panel as="section" className="space-y-4">
          <h2 className="text-xl text-leaf-deep">الكلمة المفقودة — الآية {exercise.ayahN}</h2>
          <p className="quran-text text-center" lang="ar">
            {exercise.words.map((w, i) => (
              <span key={i}>
                {i === exercise.idx ? <span className="mx-1 inline-block min-w-20 rounded-xl border-b-4 border-dashed border-leaf bg-mint px-2">{exAnswer ?? "؟"}</span> : w}{" "}
              </span>
            ))}
          </p>
          <div className="flex flex-wrap justify-center gap-2" style={{ fontFamily: "var(--font-quran)" }}>
            {[...(exercise.options ?? [])].sort().map((o) => (
              <button
                key={o}
                type="button"
                disabled={exAnswer === exercise.answer}
                onClick={() => { setExAnswer(o); playTone(o === exercise.answer ? "success" : "try", sound); }}
                className={`min-h-14 rounded-2xl border-2 px-5 text-2xl ${exAnswer === o ? (o === exercise.answer ? "border-leaf bg-mint" : "border-peach bg-[#FFF1E8]") : "border-leaf/20 bg-white"}`}
              >
                {o}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="text-center font-bold">
            {exAnswer === exercise.answer ? "أحسنت! كلمة صحيحة." : exAnswer ? "ليست هذه، حاول مرة أخرى." : ""}
          </div>
          <div className="flex justify-center">
            <Button onClick={() => { setExSeed((s) => s + 1); setExAnswer(null); }}>تمرين آخر</Button>
          </div>
          {similar.length ? (
            <div className="rounded-3xl bg-[#FFF8E6] p-4">
              <h3 className="text-lg text-leaf-deep">آيات متشابهة — انتبه للفرق</h3>
              <ul className="mt-2 space-y-3">
                {similar.map((p, i) => (
                  <li key={i} className="rounded-2xl bg-white p-3">
                    <p className="quran-text text-xl" lang="ar">{surah.ayahs[p.ayah - 1].text} <AyahNumber n={p.ayah} /></p>
                    <p className="quran-text text-xl text-ink-soft" lang="ar">{p.other.text} <span className="font-[family-name:var(--font-body)] text-sm">(سورة {p.other.surahName}: {p.other.ayah})</span></p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Panel>
      ) : null}

      {mode === "meanings" && (
        <Panel as="section" className="space-y-4">
          {notes ? (
            <>
              <p className="text-lg leading-9">{notes.content}</p>
              <ReviewBadge status={notes.reviewStatus} />
              <ul className="grid gap-2 sm:grid-cols-2">
                {notes.words.map((w, i) => (
                  <li key={i} className="rounded-2xl bg-mint/60 p-3">
                    <p className="text-lg font-extrabold text-leaf-deep">{w.word} <span className="text-sm font-bold text-ink-soft">(آية {w.ayah})</span></p>
                    <p>{w.meaning}</p>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-ink-soft">المصدر: {notes.sourceName}</p>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 text-center">
              <Nabta mood="reading" className="h-24 w-24" />
              <p className="font-bold">معاني هذه السورة ستُضاف قريباً بعد إعدادها ومراجعتها.</p>
            </div>
          )}
        </Panel>
      )}

      {mode === "review" && (
        <Panel as="section" className="space-y-4 text-center">
          {progress.memorized.length === 0 ? (
            <p className="font-bold">علّم الآيات التي حفظتها في وضع «حفظ» أولاً، ثم عد للمراجعة.</p>
          ) : (
            <>
              <p className="text-lg font-bold">اقرأ الآيات التي حفظتها من ذاكرتك، ثم أخبرنا:</p>
              <p className="text-sm text-ink-soft">صندوق المراجعة الحالي: {progress.box} من 5 — كلما تذكرت أكثر طالت المدة حتى المراجعة التالية.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button onClick={async () => { await setProgress((p) => review(p, true)); playTone("success", sound); }}>تذكرتها جيداً</Button>
                <Button variant="secondary" onClick={() => setProgress((p) => review(p, false))}>أحتاج إلى مراجعة أكثر</Button>
              </div>
              {progress.dueAt ? <p className="text-sm">المراجعة التالية: {new Date(progress.dueAt).toLocaleDateString("ar-u-nu-latn")}</p> : null}
            </>
          )}
          <p className="text-xs text-ink-soft">لا نحذف أي تقدم إذا فاتتك المراجعة.</p>
        </Panel>
      )}

      <p className="text-center text-xs text-ink-soft">
        <BookmarkPlus className="me-1 inline h-3 w-3" aria-hidden />
        النص القرآني بالرسم العثماني من موسوعة القرآن الكريم (quranenc.com)، منقول دون أي تعديل.{" "}
        <a href="/sources/" className="underline">المصادر</a>
      </p>
    </div>
  );
}
