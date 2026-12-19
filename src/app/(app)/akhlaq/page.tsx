import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import type { Scenario } from "@/content/schema";
import { ScenarioList } from "@/features/akhlaq/ScenarioList";
import data from "@/generated/akhlaq.json";

export const metadata: Metadata = { title: "أخلاقي — ماذا تفعل لو؟" };

export default function AkhlaqPage() {
  return (
    <>
      <PageHeader title="ماذا تفعل لو؟" sub="مواقف من الحياة اليومية نتعلم منها الأخلاق الجميلة" art="akhlaq" />
      <ScenarioList scenarios={data as Scenario[]} />
    </>
  );
}
