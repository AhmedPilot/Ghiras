import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { QuranIndex } from "@/features/quran/QuranIndex";

export const metadata: Metadata = { title: "قرآني" };

export default function QuranPage() {
  return (
    <>
      <PageHeader title="قرآني" sub="اقرأ واحفظ وراجع سور جزء عمّ" art="quran" />
      <QuranIndex />
    </>
  );
}
