import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChallengesView } from "@/features/challenges/ChallengesView";

export const metadata: Metadata = { title: "تحديات اليوم" };

export default function ChallengesPage() {
  return (
    <>
      <PageHeader title="تحديات اليوم" sub="من 3 إلى 5 أنشطة مقترحة كل يوم" art="challenges" />
      <ChallengesView />
    </>
  );
}
