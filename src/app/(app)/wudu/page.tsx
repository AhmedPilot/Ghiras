import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import type { Lesson } from "@/content/schema";
import { LessonList } from "@/features/lessons/LessonList";
import data from "@/generated/wudu.json";

export const metadata: Metadata = { title: "وضوئي" };

export default function Page() {
  return (
    <>
      <PageHeader title="وضوئي" sub="خطوات الوضوء وآدابه" art="wudu" actions={<LinkButton href="/prayer/" variant="secondary" size="sm">دروس الصلاة</LinkButton>} />
      <LessonList lessons={data as Lesson[]} base="/wudu" />
    </>
  );
}
