"use client";
import { Nabta } from "@/components/illustrations/Nabta";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" className="mx-auto flex min-h-[60dvh] max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
      <Nabta mood="encouraging" className="h-36 w-36" />
      <h1 className="text-3xl text-leaf-deep">حدث خطأ غير متوقع</h1>
      <p>لا تقلق، تقدّمك محفوظ. جرّب مرة أخرى.</p>
      <button type="button" onClick={reset} className="inline-flex min-h-12 items-center rounded-full bg-leaf-strong px-6 font-bold text-white">
        حاول مرة أخرى
      </button>
    </main>
  );
}
