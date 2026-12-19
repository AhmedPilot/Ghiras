import type { Metadata } from "next";
import { Nabta } from "@/components/illustrations/Nabta";
import { LinkButton } from "@/components/ui/Button";
import { t } from "@/i18n";

export const metadata: Metadata = { title: "عن غراس" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 leading-9">
      <div className="flex flex-col items-center text-center">
        <Nabta mood="welcoming" className="h-36 w-36" />
        <h1 className="text-4xl text-leaf-deep">عن غِراس</h1>
        <p className="mt-2 text-xl font-bold text-peach">{t.app.slogan}</p>
        <p className="text-lg text-ink-soft">{t.app.slogan2}</p>
      </div>
      <section>
        <h2 className="text-2xl text-leaf-deep">ما هو غراس؟</h2>
        <p>غراس منصة تعليمية إسلامية مجانية وغير ربحية للأطفال من 4 إلى 15 سنة، تساعدهم على تعلّم القرآن الكريم والصلاة والأخلاق وسيرة الأنبياء من خلال القصص المصوّرة والألعاب والتحديات اليومية وحديقة شخصية تنمو مع كل خطوة تعلّم.</p>
      </section>
      <section>
        <h2 className="text-2xl text-leaf-deep">مبادئنا</h2>
        <ul className="list-disc space-y-1 ps-6">
          <li>مجاني للأبد، بلا إعلانات ولا مشتريات.</li>
          <li>الدقة الدينية أولاً: كل محتوى ديني له مصدر، ولا يُنشر إلا بعد مراجعة علمية بشرية.</li>
          <li>الخصوصية بالتصميم: لا حسابات، ولا تتبع، وكل البيانات على جهازك.</li>
          <li>وقت شاشة معتدل: 10–15 دقيقة يومياً تكفي، دون ضغط أو شعور بالذنب.</li>
          <li>النقاط تقيس التقدم التعليمي فقط، ولا تُسمّى حسنات، ولا ترتّب الأطفال حسب التدين.</li>
          <li>لا نصوّر الأنبياء ولا الملائكة، ولا نستخدم موسيقى، والمؤثرات الصوتية اختيارية.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-2xl text-leaf-deep">صدقة جارية</h2>
        <p>{t.app.charity}</p>
      </section>
      <div className="flex flex-wrap justify-center gap-3">
        <LinkButton href="/sources/">المصادر والمراجع</LinkButton>
        <LinkButton href="/privacy/" variant="secondary">
          سياسة الخصوصية
        </LinkButton>
      </div>
    </article>
  );
}
