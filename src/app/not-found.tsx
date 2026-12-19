import Link from "next/link";
import { Nabta } from "@/components/illustrations/Nabta";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-4 text-center">
      <Nabta mood="thinking" className="h-40 w-40" />
      <h1 className="text-3xl text-leaf-deep">لم نجد هذه الصفحة</h1>
      <p className="text-lg">ربما تغيّر عنوانها. لنعد إلى الحديقة!</p>
      <Link href="/" className="inline-flex min-h-12 items-center rounded-full bg-leaf-strong px-6 font-bold text-white">
        الصفحة الرئيسية
      </Link>
    </main>
  );
}
