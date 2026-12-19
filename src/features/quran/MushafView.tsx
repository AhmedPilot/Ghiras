"use client";
import { BookOpen, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Unavailable } from "@/components/ui/Unavailable";
import { mushaf, quranIndex } from "@/content";
import { clampPage, mushafSrc, pageFromHash, surahForPage, surahsInRange, surahsStartingOn } from "./mushafPages";

const LAST_PAGE_KEY = "ghiras-mushaf-page";

/**
 * Reads the published Mushaf page images. No points are attached to reading (worship is never scored).
 * Next page is to the left, as in a printed Arabic Mushaf: ArrowLeft / swipe right goes forward.
 */
export function MushafView() {
  const pages = mushaf.pages;
  const first = mushaf.firstPage;
  const last = mushaf.lastPage;
  const [page, setPage] = useState<number | null>(null);
  const [jump, setJump] = useState("");
  const [loaded, setLoaded] = useState(false);
  const touchX = useRef<number | null>(null);
  const top = useRef<HTMLDivElement>(null);

  // Start from the link (#p=), else the last page read on this device, else page 1. Client only.
  useEffect(() => {
    const range = { first, last };
    const fromHash = pageFromHash(window.location.hash, range);
    const saved = Number(window.localStorage.getItem(LAST_PAGE_KEY));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the page comes from the URL hash and local storage, which exist only on the client
    setPage(fromHash ?? (saved ? clampPage(saved, range) : first));
    const onHash = () => {
      const p = pageFromHash(window.location.hash, range);
      if (p) setPage(p);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [first, last]);

  useEffect(() => {
    if (page === null) return;
    window.localStorage.setItem(LAST_PAGE_KEY, String(page));
    if (window.location.hash !== `#p=${page}`) window.history.replaceState(null, "", `#p=${page}`);
    // Warm the neighbours so turning a page feels instant.
    for (const n of [page + 1, page - 1]) if (n >= first && n <= last) new Image().src = mushafSrc(n);
  }, [page, first, last]);

  if (!mushaf.published || pages === 0) {
    return (
      <Unavailable title="صفحات المصحف بانتظار التحقق البشري">
        صفحات المصحف لا تُعرض في النسخة العامة حتى يراجعها مختص.
      </Unavailable>
    );
  }

  const go = (n: number) => {
    const next = clampPage(n, { first, last });
    if (next === page) return;
    setLoaded(false);
    setPage(next);
    top.current?.scrollIntoView({ block: "start" });
  };

  const current = page ?? first;
  const surah = surahForPage(current, mushaf.surahStartPage, mushaf.firstPageSurah);
  const jumpList = surahsInRange(mushaf.surahStartPage, mushaf.firstPageSurah, first);
  const surahName = quranIndex.find((s) => s.number === surah)?.nameAr ?? "";
  const starting = surahsStartingOn(current, mushaf.surahStartPage);
  const nameOf = (n: number) => quranIndex.find((s) => s.number === n)?.nameAr ?? String(n);

  return (
    <div className="mx-auto max-w-3xl space-y-4" ref={top}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] bg-white p-3 shadow-[var(--shadow-soft)]">
        <p className="flex items-center gap-2 text-lg font-extrabold text-leaf-deep" data-testid="mushaf-where">
          <BookOpen className="h-6 w-6" aria-hidden />
          سورة {surahName}
          <span className="text-base font-bold text-ink-soft">· صفحة {current}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="mushaf-surah">
            اذهب إلى سورة
          </label>
          <select
            id="mushaf-surah"
            data-testid="mushaf-surah"
            className="min-h-12 rounded-2xl border-2 border-leaf/20 bg-cream px-3 font-bold"
            value={surah}
            onChange={(e) => go(jumpList.find((x) => x.surah === Number(e.target.value))?.page ?? first)}
          >
            {jumpList.map(({ surah: n }) => (
              <option key={n} value={n}>
                {n}. سورة {nameOf(n)}
              </option>
            ))}
          </select>
          <form
            className="flex items-center gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              if (jump) go(Number(jump));
              setJump("");
            }}
          >
            <label className="sr-only" htmlFor="mushaf-page">
              رقم الصفحة
            </label>
            <input
              id="mushaf-page"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="صفحة"
              aria-describedby="mushaf-range"
              value={jump}
              onChange={(e) => setJump(e.target.value.replace(/\D/g, "").slice(0, 3))}
              className="min-h-12 w-20 rounded-2xl border-2 border-leaf/20 bg-cream px-3 text-center font-bold"
            />
            <button type="submit" className="flex h-12 w-12 items-center justify-center rounded-full bg-mint text-leaf-deep hover:bg-[#cdf0dc]" aria-label="اذهب إلى الصفحة">
              <Search className="h-5 w-5" aria-hidden />
            </button>
          </form>
        </div>
      </div>

      {starting.length ? (
        <p className="text-center text-base font-extrabold text-[#1F5F8B]">
          {starting.length === 1 ? `في هذه الصفحة تبدأ سورة ${nameOf(starting[0])}` : `في هذه الصفحة تبدأ سور: ${starting.map(nameOf).join("، ")}`}
        </p>
      ) : null}

      {/* A decorated frame that makes the page feel special for children; the page itself is untouched. */}
      <figure
        className="relative rounded-[2.5rem] bg-gradient-to-br from-sun via-[#FFE7A8] to-mint p-3 shadow-[var(--shadow-soft)] sm:p-5"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) < 60) return;
          go(dx > 0 ? current + 1 : current - 1);
        }}
      >
        <div className="rounded-[2rem] bg-white p-2 ring-4 ring-white/70 sm:p-3">
          {page !== null ? (
            // eslint-disable-next-line @next/next/no-img-element -- static export serves pre-sized WebP pages; next/image optimisation is unavailable
            <img
              key={current}
              src={mushafSrc(current)}
              alt={`صفحة ${current} من المصحف الشريف، سورة ${surahName}`}
              width={mushaf.pageSize[0]}
              height={mushaf.pageSize[1]}
              decoding="async"
              onLoad={() => setLoaded(true)}
              className={`mx-auto h-auto w-full rounded-2xl transition-opacity duration-200 ${loaded ? "opacity-100" : "opacity-60"}`}
              data-testid="mushaf-page"
            />
          ) : (
            <div className="w-full rounded-2xl bg-cream" style={{ aspectRatio: `${mushaf.pageSize[0]} / ${mushaf.pageSize[1]}` }} />
          )}
        </div>
        <figcaption className="mt-2 text-center text-sm font-bold text-ink">
          {mushaf.title}
          {mushaf.riwaya ? ` · رواية حفص عن عاصم` : ""} · <span id="mushaf-range">الصفحات {first}–{last}</span>
        </figcaption>
      </figure>

      <nav className="flex items-center justify-between gap-3" aria-label="تقليب الصفحات">
        <button
          type="button"
          onClick={() => go(current - 1)}
          disabled={current <= first}
          className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-lg font-extrabold text-leaf-deep shadow-[var(--shadow-soft)] disabled:opacity-40"
          data-testid="mushaf-prev"
        >
          <ChevronRight className="h-6 w-6" aria-hidden />
          الصفحة السابقة
        </button>
        <button
          type="button"
          onClick={() => go(current + 1)}
          disabled={current >= last}
          className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full bg-leaf-strong px-4 text-lg font-extrabold text-white shadow-[var(--shadow-pop)] disabled:opacity-40"
          data-testid="mushaf-next"
        >
          الصفحة التالية
          <ChevronLeft className="h-6 w-6" aria-hidden />
        </button>
      </nav>
      <p className="text-center text-sm text-ink-soft">يمكنك أيضاً السحب يميناً للصفحة التالية، أو استخدام أسهم لوحة المفاتيح.</p>
      <KeyboardPaging onPrev={() => go(current - 1)} onNext={() => go(current + 1)} />
    </div>
  );
}

function KeyboardPaging({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  const handlers = useRef({ onPrev, onNext });
  useEffect(() => {
    handlers.current = { onPrev, onNext };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName)) return;
      if (e.key === "ArrowLeft") handlers.current.onNext();
      if (e.key === "ArrowRight") handlers.current.onPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
