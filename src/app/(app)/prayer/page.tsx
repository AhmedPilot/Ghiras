import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import type { Lesson } from "@/content/schema";
import { LessonList } from "@/features/lessons/LessonList";
import data from "@/generated/prayer.json";

export const metadata: Metadata = { title: "صلاتي" };

export default function Page() {
  return (
    <>
      <PageHeader title="صلاتي" sub="تعلّم الصلاة خطوة بخطوة" art="prayer" actions={<LinkButton href="/wudu/" variant="secondary" size="sm">دروس الوضوء</LinkButton>} />
      <LessonList lessons={data as Lesson[]} base="/prayer" />
    </>
  );
}
