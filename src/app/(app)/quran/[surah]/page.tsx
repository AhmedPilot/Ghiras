import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import type { QuranSurah, SurahNotes } from "@/content/schema";
import { SurahView } from "@/features/quran/SurahView";
import { findSimilarAyahs } from "@/features/quran/quranUtils";
import notesJson from "@/generated/quran-notes.json";
import sourceJson from "@/generated/quran-source.json";
import surahsJson from "@/generated/quran-surahs.json";

const surahs = surahsJson as QuranSurah[];
const notes = notesJson as SurahNotes[];
export const dynamicParams = false;

export function generateStaticParams() {
  return surahs.length ? surahs.map((s) => ({ surah: String(s.number) })) : [{ surah: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ surah: string }> }): Promise<Metadata> {
  const { surah } = await params;
  const s = surahs.find((x) => String(x.number) === surah);
  return { title: s ? `سورة ${s.nameAr}` : "قرآني" };
}

export default async function SurahPage({ params }: { params: Promise<{ surah: string }> }) {
  const { surah: n } = await params;
  const surah = surahs.find((s) => String(s.number) === n);
  if (!surah) {
    if (surahs.length === 0)
      return (
        <>
          <PageHeader title="قرآني" back={{ href: "/quran/", label: "قرآني" }} />
          <p className="rounded-3xl bg-white p-6 text-center font-bold" data-testid="unavailable">نصوص القرآن بانتظار التحقق البشري قبل النشر.</p>
        </>
      );
    notFound();
  }
  const fatiha = surahs.find((s) => s.number === 1);
  const basmala = surah.number !== 1 && surah.number !== 9 && fatiha ? fatiha.ayahs[0].text : null;
  return (
    <>
      <PageHeader title="" back={{ href: "/quran/", label: "قرآني" }} />
      <SurahView surah={surah} notes={notes.find((x) => x.surah === surah.number) ?? null} basmala={basmala} similar={findSimilarAyahs(surah, surahs)} verified={sourceJson.humanVerification.status === "verified"} />
    </>
  );
}
