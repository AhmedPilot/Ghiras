import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import type { ResolvedDhikr } from "@/content/types";
import { AdhkarView } from "@/features/adhkar/AdhkarView";
import data from "@/generated/adhkar.json";

export const metadata: Metadata = { title: "أذكاري" };

export default function AdhkarPage() {
  return (
    <>
      <PageHeader title="أذكاري" sub="أذكار اليوم والليلة مع مصادرها" art="adhkar" />
      <AdhkarView adhkar={data as ResolvedDhikr[]} />
    </>
  );
}
