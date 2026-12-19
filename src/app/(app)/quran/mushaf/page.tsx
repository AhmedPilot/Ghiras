import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { MushafView } from "@/features/quran/MushafView";

export const metadata: Metadata = { title: "المصحف الشريف" };

export default function MushafPage() {
  return (
    <>
      <PageHeader title="المصحف الشريف" sub="اقرأ من صفحات المصحف، وقلّب الصفحات بهدوء" art="quran" />
      <MushafView />
    </>
  );
}
