import type { Metadata } from "next";
import { CONTENT_MODE, quranSource } from "@/content";
import report from "@/generated/report.json";

export const metadata: Metadata = { title: "المصادر والمراجع" };

const LABELS: Record<string, string> = {
  quran: "نصوص القرآن",
  prayer: "دروس الصلاة",
  wudu: "دروس الوضوء",
  stories: "قصص الأنبياء",
  akhlaq: "مواقف الأخلاق",
  adhkar: "الأذكار",
  questions: "بنك الأسئلة",
  quranNotes: "معاني الكلمات",
  whoami: "لعبة من أنا؟",
  spotMistake: "لعبة اكتشف الخطأ",
  sequences: "لعبة رتب الأحداث",
  memory: "بطاقات الذاكرة",
  missingWord: "الكلمة المفقودة",
  journey: "رحلة إلى مكة",
  names: "أسماء الله الحسنى",
  seerah: "كنز السيرة",
};

export default function SourcesPage() {
  const r = report as { mode: string; modules: Record<string, { total: number; published: number; withheld: string[] }> };
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 leading-8">
      <h1 className="text-4xl text-leaf-deep">المصادر والمراجع</h1>
      <p>الدقة الدينية هي أولويتنا الأولى. لكل عنصر ديني في غراس مصدر ومرجع واضح، ويمر بمراحل مراجعة: مسودة، بانتظار المراجعة، مُتحقق منه، أو مرفوض. لا يظهر في النسخة العامة إلا ما تحقق منه مراجع بشري مختص.</p>
      <section>
        <h2 className="text-2xl text-leaf-deep">المصادر الأساسية</h2>
        <ul className="list-disc space-y-1 ps-6">
          <li>القرآن الكريم — رواية حفص عن عاصم.</li>
          <li>صحيح البخاري وصحيح مسلم.</li>
          <li>كتب السنن المعتمدة (أبو داود، الترمذي، النسائي، ابن ماجه) مع بيان الدرجة بعد المراجعة.</li>
          <li>التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف (لمعاني الكلمات).</li>
          <li>السيرة النبوية لابن هشام (لأحداث السيرة).</li>
        </ul>
      </section>
      <section>
        <h2 className="text-2xl text-leaf-deep">مصدر النص القرآني</h2>
        <p>
          {quranSource.name}، عبر حزمة {quranSource.package}@{quranSource.packageVersion} ({quranSource.compiler})، الترخيص: {quranSource.license}.
        </p>
        <p>يُستورد النص بسكربت يتحقق من رقم السورة وعدد الآيات وترتيبها مقارنة بمصدر بيانات مستقل، ويحسب بصمة SHA-256 لكل سورة، ويعرض النص كما هو دون أي تعديل.</p>
        <p className="font-bold">حالة التحقق البشري: {quranSource.humanVerification.status === "verified" ? `تم التحقق — ${quranSource.humanVerification.reviewedBy}` : "بانتظار المقارنة بالمصحف من مختص."}</p>
        <p>التلاوة الصوتية: غير متاحة حالياً حتى تتوفر تلاوات بشرية موثقة بترخيص واضح.</p>
      </section>
      <section>
        <h2 className="text-2xl text-leaf-deep">حالة النشر في هذه النسخة ({CONTENT_MODE === "preview" ? "معاينة" : "عامة"})</h2>
        <table className="mt-2 w-full overflow-hidden rounded-2xl bg-white text-start shadow-[var(--shadow-soft)]">
          <thead className="bg-mint">
            <tr>
              <th className="p-2 text-start">الوحدة</th>
              <th className="p-2 text-start">المنشور</th>
              <th className="p-2 text-start">الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(r.modules).map(([k, v]) => (
              <tr key={k} className="border-t border-leaf/10">
                <td className="p-2">{LABELS[k] ?? k}</td>
                <td className="p-2">{v.published}</td>
                <td className="p-2">{v.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {CONTENT_MODE === "preview" ? <p className="mt-2 text-sm text-ink-soft">في نسخة المعاينة تظهر المسودات التعليمية مع شارة «بانتظار المراجعة العلمية».</p> : null}
      </section>
      <section>
        <h2 className="text-2xl text-leaf-deep">ملاحظات تحريرية</h2>
        <ul className="list-disc space-y-1 ps-6">
          <li>القصص صياغة تعليمية مبسطة، والاقتباسات القرآنية بين الأقواس ﴿ ﴾، دون اختلاق حوارات أو أحداث.</li>
          <li>لا نعدّ مسائل الخلاف الفقهي المعتبر أخطاءً.</li>
          <li>لا نخترع أحاديث أو درجات صحة أو أعداد تكرار.</li>
        </ul>
      </section>
    </article>
  );
}
