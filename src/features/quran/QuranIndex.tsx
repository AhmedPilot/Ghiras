"use client";
import { BookOpen, BookOpenCheck, CheckCircle2, Clock, Lock } from "lucide-react";
import Link from "next/link";
import { ReviewBadge } from "@/components/ui/misc";
import { Unavailable } from "@/components/ui/Unavailable";
import { mushaf, quranIndex, quranSource } from "@/content";
import { surahsInRange } from "@/features/quran/mushafPages";
import { isDue } from "@/lib/spaced";
import { useActiveProfile } from "@/store/app";

export function QuranIndex() {
  const profile = useActiveProfile();
  const available = quranIndex.filter((s) => s.available);
  const due = available.filter((s) => isDue(profile?.quran[String(s.number)]));
  const later = quranIndex.filter((s) => !s.available);
  const mushafSurahs = surahsInRange(mushaf.surahStartPage, mushaf.firstPageSurah, mushaf.firstPage);

  return (
    <div className="space-y-8">
      {mushaf.published ? (
        <section aria-labelledby="mushaf" className="overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-sun via-[#FFE7A8] to-mint p-1.5 shadow-[var(--shadow-soft)]">
          <div className="rounded-[2.2rem] bg-white/85 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="mushaf" className="flex items-center gap-2 text-2xl text-leaf-deep">
                  <BookOpen className="h-7 w-7" aria-hidden /> المصحف الشريف
                </h2>
                <p className="text-sm font-bold text-ink-soft">
                  {mushaf.title} الملوّن · جزء تبارك وجزء عمّ (الصفحات {mushaf.firstPage}–{mushaf.lastPage}) · رواية حفص عن عاصم
                </p>
              </div>
              <Link href="/quran/mushaf/" className="inline-flex min-h-14 items-center gap-2 rounded-full bg-leaf-strong px-6 text-lg font-extrabold text-white shadow-[var(--shadow-pop)]" data-testid="open-mushaf">
                افتح المصحف
              </Link>
            </div>
            <details className="mt-4">
              <summary className="min-h-12 cursor-pointer py-3 font-extrabold text-leaf-deep">فهرس السور ({mushafSurahs.length} سورة)</summary>
              <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {mushafSurahs.map(({ surah: n, page }) => (
                  <li key={n}>
                    <Link href={`/quran/mushaf/#p=${page}`} className="flex min-h-12 items-center gap-2 rounded-2xl bg-cream px-3 font-bold hover:bg-mint" data-testid={`mushaf-surah-${n}`}>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-leaf-deep">{n}</span>
                      {quranIndex.find((s) => s.number === n)?.nameAr ?? n}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </section>
      ) : null}

      {available.length === 0 ? (
        <Unavailable title="تمارين الحفظ بانتظار التحقق البشري">
          نصوص القرآن مستوردة من مصدر موثّق ومُتحقق منها آلياً، لكنها لا تُنشر في النسخة العامة حتى يراجعها مختص ويقارنها بالمصحف.
        </Unavailable>
      ) : null}

      {due.length ? (
        <section aria-labelledby="due" className="rounded-[2rem] bg-sun/30 p-5">
          <h2 id="due" className="flex items-center gap-2 text-xl text-leaf-deep">
            <Clock className="h-6 w-6" aria-hidden /> مراجعة اليوم
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {due.map((s) => (
              <li key={s.number}>
                <Link href={`/quran/${s.number}/?mode=review`} className="inline-flex min-h-12 items-center rounded-full bg-white px-4 font-bold shadow-sm hover:bg-mint">
                  سورة {s.nameAr}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {available.length ? (
        <section aria-labelledby="surahs">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <h2 id="surahs" className="text-2xl text-leaf-deep">
              الفاتحة وجزء عمّ
            </h2>
            <ReviewBadge status={quranSource.humanVerification.status} />
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[...available].sort((a, b) => (a.number === 1 ? -1 : b.number === 1 ? 1 : b.number - a.number)).map((s) => {
              const p = profile?.quran[String(s.number)];
              const mem = p?.memorized.length ?? 0;
              return (
                <li key={s.number}>
                  <Link href={`/quran/${s.number}/`} className="flex h-full flex-col gap-1 rounded-3xl bg-white p-4 shadow-[var(--shadow-soft)] transition hover:-translate-y-1" data-testid={`surah-${s.number}`}>
                    <span className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-sm font-extrabold text-leaf-deep">{s.number}</span>
                      {mem >= s.ayahCount ? <CheckCircle2 className="h-6 w-6 text-leaf" aria-label="محفوظة" /> : p?.readComplete ? <BookOpenCheck className="h-6 w-6 text-sky" aria-label="مقروءة" /> : null}
                    </span>
                    <span className="text-xl font-extrabold text-leaf-deep">سورة {s.nameAr}</span>
                    <span className="text-sm text-ink-soft">
                      {s.ayahCount} آيات • حفظت {mem}
                    </span>
                    <span className="mt-1 h-2 overflow-hidden rounded-full bg-mint">
                      <span className="block h-full rounded-full bg-leaf" style={{ width: `${(mem / s.ayahCount) * 100}%` }} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="later" className="rounded-[2rem] bg-white/60 p-5">
        <h2 id="later" className="text-xl text-leaf-deep">
          سور تُضاف لاحقاً بإذن الله
        </h2>
        <p className="text-sm text-ink-soft">البنية جاهزة لإضافة جزء تبارك وبقية المصحف بعد استيرادها والتحقق منها.</p>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {later.slice(0, 40).map((s) => (
            <li key={s.number} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm text-ink-soft">
              <Lock className="h-3 w-3" aria-hidden /> {s.nameAr}
            </li>
          ))}
          <li className="px-2 py-1 text-sm text-ink-soft">… و{later.length - 40} سورة أخرى</li>
        </ul>
      </section>

      <section className="rounded-[2rem] bg-sky-soft p-5 text-sm leading-7" aria-labelledby="src">
        <h2 id="src" className="text-lg text-leaf-deep">
          مصدر النص القرآني
        </h2>
        <p>
          {quranSource.name} — رواية {quranSource.riwaya === "Hafs 'an 'Asim" ? "حفص عن عاصم" : quranSource.riwaya}. حُزمة {quranSource.package}@{quranSource.packageVersion} ({quranSource.license}).
        </p>
        <p>يُعرض النص كما ورد في المصدر دون أي تعديل، مع تحقق آلي من عدد الآيات وترتيبها وبصمة التحقق (SHA-256).</p>
        <p className="font-bold">التلاوة الصوتية: غير متاحة حالياً حتى نحصل على تلاوات بشرية موثّقة بإذن استخدام واضح. لا نستخدم أبداً القراءة الآلية للقرآن.</p>
      </section>
    </div>
  );
}
