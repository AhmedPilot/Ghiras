import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import type { Question } from "@/content/schema";
import { FamilyPage } from "@/features/family/FamilyPage";
import questionsJson from "@/generated/questions.json";

export const metadata: Metadata = { title: "تحدي العائلة" };

export default function Page() {
  return (
    <>
      <PageHeader title="تحدي العائلة" sub="من 2 إلى 6 لاعبين على جهاز واحد — الكبار والصغار معاً" art="family" />
      <FamilyPage questions={questionsJson as Question[]} />
    </>
  );
}
