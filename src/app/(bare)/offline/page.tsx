import type { Metadata } from "next";
import Link from "next/link";
import { Nabta } from "@/components/illustrations/Nabta";

export const metadata: Metadata = { title: "دون اتصال" };

export default function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
      <Nabta mood="sleeping" className="h-44 w-44" />
      <h1 className="text-3xl text-leaf-deep">أنت غير متصل بالإنترنت</h1>
      <p className="text-lg">لا بأس! الصفحات التي زرتها من قبل والمحتوى المحفوظ متاحة دون اتصال. جرّب العودة إلى الرئيسية أو إلى حديقتك.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Link href="/home/" className="inline-flex min-h-12 items-center rounded-full bg-leaf-strong px-6 font-bold text-white">
          الرئيسية
        </Link>
        <Link href="/garden/" className="inline-flex min-h-12 items-center rounded-full bg-white px-6 font-bold text-leaf-deep shadow">
          حديقتي
        </Link>
        <Link href="/games/" className="inline-flex min-h-12 items-center rounded-full bg-white px-6 font-bold text-leaf-deep shadow">
          الألعاب
        </Link>
      </div>
    </div>
  );
}
