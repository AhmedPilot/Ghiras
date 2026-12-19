"use client";
import { Download, Printer, RotateCcw, Trash2, Upload, UserPlus, X } from "lucide-react";
import { useRef, useState } from "react";
import { AVATARS, AVATAR_LABELS, Avatar } from "@/components/illustrations/Avatar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, LinkButton } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Panel, Toggle } from "@/components/ui/misc";
import { levelForPoints } from "@/config/garden";
import { quranIndex } from "@/content";
import { AGE_GROUPS, type AgeGroup } from "@/content/schema";
import { useT } from "@/i18n";
import { createBackup, parseBackup } from "@/lib/backup";
import { uid } from "@/lib/id";
import { hashPin, isValidPin } from "@/lib/pin";
import { sanitizeNickname } from "@/lib/profile";
import type { Profile } from "@/lib/types";
import { useApp } from "@/store/app";
import { buildReport } from "./report";

type Confirm = { kind: "reset" | "delete"; profile: Profile } | { kind: "wipe" } | { kind: "import"; profiles: Profile[] } | null;

export function ParentDashboard() {
  const t = useT();
  const profiles = useApp((s) => s.profiles);
  const settings = useApp((s) => s.settings);
  const updateSettings = useApp((s) => s.updateSettings);
  const update = useApp((s) => s.updateProfile);
  const del = useApp((s) => s.deleteProfile);
  const reset = useApp((s) => s.resetProfile);
  const replaceAll = useApp((s) => s.replaceAll);
  const wipeAll = useApp((s) => s.wipeAll);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [status, setStatus] = useState("");
  const [pin, setPin] = useState("");
  const [newChallenge, setNewChallenge] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const selected = profiles.find((p) => p.id === (selectedId ?? settings.activeProfileId)) ?? profiles[0] ?? null;
  const report = selected ? buildReport(selected) : null;

  function exportJson() {
    const blob = new Blob([JSON.stringify(createBackup(profiles), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ghiras-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus("تم تصدير النسخة الاحتياطية.");
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const res = parseBackup(await file.text());
    if (fileRef.current) fileRef.current.value = "";
    if (!res.ok) {
      setStatus(res.error === "too_large" ? "الملف كبير جداً." : res.error === "not_json" ? "الملف ليس نسخة احتياطية صالحة (JSON غير صحيح)." : "الملف تالف أو لا يطابق صيغة نسخ غراس الاحتياطية. لم يتغير شيء.");
      return;
    }
    setConfirm({ kind: "import", profiles: res.profiles });
  }

  async function doConfirm() {
    if (!confirm) return;
    if (confirm.kind === "reset") await reset(confirm.profile.id);
    if (confirm.kind === "delete") await del(confirm.profile.id);
    if (confirm.kind === "wipe") await wipeAll();
    if (confirm.kind === "import") await replaceAll(confirm.profiles);
    setStatus(confirm.kind === "import" ? "تمت استعادة النسخة الاحتياطية." : confirm.kind === "wipe" ? "تم حذف جميع البيانات المحلية." : confirm.kind === "reset" ? "تمت إعادة ضبط التقدم." : "تم حذف الملف.");
    setConfirm(null);
  }

  return (
    <div className="space-y-6">
      <div className="no-print">
        <PageHeader title={t.categories.parents} sub="متابعة هادئة لتعلم أطفالك، دون مراقبة أو تتبع." art="parents" />
      </div>
      <p className="no-print rounded-2xl bg-[#FFF8E6] p-4 text-sm leading-7">
        تُحفظ كل البيانات في متصفح هذا الجهاز فقط. قد تُفقد إذا مُسحت بيانات المتصفح أو استُخدم التصفح الخاص، لذا ننصح بتصدير نسخة احتياطية بين حين وآخر.
      </p>
      <div aria-live="polite" className="no-print min-h-6 font-bold text-leaf-deep" data-testid="parent-status">
        {status}
      </div>

      {/* Profiles */}
      <Panel as="section" className="no-print space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl text-leaf-deep">ملفات الأطفال</h2>
          <LinkButton href="/onboarding/" size="sm" variant="secondary">
            <UserPlus className="h-5 w-5" aria-hidden /> إضافة
          </LinkButton>
        </div>
        {profiles.length === 0 ? <p className="text-ink-soft">لا توجد ملفات بعد.</p> : null}
        <ul className="space-y-3">
          {profiles.map((p) => (
            <li key={p.id} className={`rounded-3xl p-3 ${selected?.id === p.id ? "bg-mint" : "bg-cream"}`} data-testid={`parent-profile-${p.nickname}`}>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={() => setSelectedId(p.id)} className="flex min-h-12 flex-1 items-center gap-3 text-start" aria-pressed={selected?.id === p.id}>
                  <Avatar name={p.avatar} className="h-12 w-12" />
                  <span>
                    <span className="block font-extrabold">{p.nickname}</span>
                    <span className="text-sm text-ink-soft">
                      {t.ages[p.ageGroup].name} • {p.points} نقطة • {levelForPoints(p.points).name}
                    </span>
                  </span>
                </button>
                <Button size="sm" variant="secondary" onClick={() => setConfirm({ kind: "reset", profile: p })}>
                  <RotateCcw className="h-4 w-4" aria-hidden /> إعادة ضبط
                </Button>
                <Button size="sm" variant="danger" onClick={() => setConfirm({ kind: "delete", profile: p })}>
                  <Trash2 className="h-4 w-4" aria-hidden /> حذف
                </Button>
              </div>
              {selected?.id === p.id ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="text-sm font-bold">
                    اللقب
                    <input defaultValue={p.nickname} maxLength={20} onBlur={(e) => update(p.id, (x) => ({ ...x, nickname: sanitizeNickname(e.target.value) || x.nickname }))} className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-leaf/20 bg-white px-3" />
                  </label>
                  <label className="text-sm font-bold">
                    الفئة العمرية
                    <select value={p.ageGroup} onChange={(e) => update(p.id, (x) => ({ ...x, ageGroup: e.target.value as AgeGroup }))} className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-leaf/20 bg-white px-3">
                      {AGE_GROUPS.map((a) => (
                        <option key={a} value={a}>
                          {t.ages[a].name} ({t.ages[a].range})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm font-bold">
                    مستوى الألعاب
                    <select value={p.preferences.difficulty} onChange={(e) => update(p.id, (x) => ({ ...x, preferences: { ...x.preferences, difficulty: e.target.value as "easy" } }))} className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-leaf/20 bg-white px-3">
                      <option value="easy">سهل</option>
                      <option value="medium">متوسط</option>
                      <option value="hard">صعب</option>
                    </select>
                  </label>
                  <label className="text-sm font-bold">
                    هدف يومي اختياري (دقائق)
                    <select value={p.preferences.dailyGoalMinutes ?? ""} onChange={(e) => update(p.id, (x) => ({ ...x, preferences: { ...x.preferences, dailyGoalMinutes: e.target.value ? Number(e.target.value) : null } }))} className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-leaf/20 bg-white px-3">
                      <option value="">بلا هدف</option>
                      {[10, 15, 20, 30].map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="sm:col-span-2">
                    <p className="text-sm font-bold">الصورة</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {AVATARS.map((a) => (
                        <button key={a} type="button" aria-label={AVATAR_LABELS[a]} aria-pressed={p.avatar === a} onClick={() => update(p.id, (x) => ({ ...x, avatar: a }))} className={`h-12 w-12 rounded-full ${p.avatar === a ? "ring-4 ring-leaf" : ""}`}>
                          <Avatar name={a} className="h-full w-full" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </Panel>

      {/* Report */}
      {selected && report ? (
        <Panel as="section" className="space-y-4" >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl text-leaf-deep">تقرير التعلم: {selected.nickname}</h2>
            <Button size="sm" variant="secondary" onClick={() => window.print()} className="no-print">
              <Printer className="h-5 w-5" aria-hidden /> طباعة التقرير
            </Button>
          </div>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="report-stats">
            {[
              ["نقاط التعلم", selected.points],
              ["الدروس", report.lessons],
              ["القصص", report.stories],
              ["المواقف الأخلاقية", report.scenarios],
              ["الألعاب", report.games],
              ["السور المقروءة", report.surahsRead],
              ["الآيات المحفوظة", report.memorizedAyahs],
              ["الأذكار المحفوظة", report.adhkarLearned],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-cream p-3 text-center">
                <dt className="text-sm font-bold text-ink-soft">{k}</dt>
                <dd className="text-2xl font-extrabold text-leaf-deep">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h3 className="font-extrabold">وقت التعلم التقريبي هذا الأسبوع: {report.weekMinutes} دقيقة</h3>
            <p className="text-xs text-ink-soft">تقدير تقريبي يُحسب فقط أثناء فتح التطبيق، ولا يُرسل إلى أي جهة.</p>
            <div className="mt-2 flex h-28 items-end gap-2" role="img" aria-label={`دقائق التعلم في آخر 7 أيام: ${report.week.map((d) => d.minutes).join("، ")}`}>
              {report.week.map((d) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                  <div className="w-full rounded-t-xl bg-leaf" style={{ height: `${Math.min(100, (d.minutes / 20) * 100)}%`, minHeight: d.minutes ? 6 : 2 }} />
                  <span className="text-[10px] text-ink-soft">{d.day.slice(5)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-mint p-3">
              <h3 className="font-extrabold">نقاط القوة</h3>
              <p>{report.strengths.length ? report.strengths.join("، ") : "تظهر بعد الإجابة عن عدد كافٍ من الأسئلة."}</p>
            </div>
            <div className="rounded-2xl bg-[#FFF1E8] p-3">
              <h3 className="font-extrabold">موضوعات تحتاج إلى مراجعة</h3>
              <p>{report.revision.length ? report.revision.join("، ") : "لا توجد حالياً."}</p>
            </div>
          </div>
          <div>
            <h3 className="font-extrabold">حفظ القرآن</h3>
            <ul className="mt-1 flex flex-wrap gap-2">
              {Object.entries(selected.quran).filter(([, s]) => s.memorized.length).map(([n, s]) => {
                const meta = quranIndex.find((x) => String(x.number) === n);
                return (
                  <li key={n} className="rounded-full bg-cream px-3 py-1 text-sm font-bold">
                    {meta?.nameAr ?? n}: {s.memorized.length}/{meta?.ayahCount ?? "?"}
                  </li>
                );
              })}
              {Object.values(selected.quran).every((s) => !s.memorized.length) ? <li className="text-sm text-ink-soft">لم يُسجَّل حفظ بعد.</li> : null}
            </ul>
          </div>
          <div>
            <h3 className="font-extrabold">الأنشطة المكتملة</h3>
            <p className="text-sm text-ink-soft">{report.completedLessonKeys.length ? `${report.completedLessonKeys.length} درساً وقصة مكتملة` : "لا توجد بعد."}</p>
          </div>

          <div className="no-print space-y-2 rounded-2xl bg-sky-soft p-3">
            <h3 className="font-extrabold">تحديات خاصة من الوالدين</h3>
            <form
              className="flex gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const title = newChallenge.replace(/[<>]/g, "").trim().slice(0, 100);
                if (!title) return;
                await update(selected.id, (x) => ({ ...x, customChallenges: [...x.customChallenges, { id: uid("cc"), title, createdAt: Date.now(), active: true }] }));
                setNewChallenge("");
              }}
            >
              <label htmlFor="cc" className="sr-only">
                تحدٍّ جديد
              </label>
              <input id="cc" value={newChallenge} onChange={(e) => setNewChallenge(e.target.value)} maxLength={100} placeholder="مثال: اقرأ قصة مع أخيك" className="min-h-12 flex-1 rounded-2xl border-2 border-leaf/20 bg-white px-3" />
              <Button type="submit" size="sm">
                أضف
              </Button>
            </form>
            <ul className="space-y-1">
              {selected.customChallenges.map((c) => (
                <li key={c.id} className="flex items-center justify-between rounded-xl bg-white px-3 py-1">
                  {c.title}
                  <button type="button" aria-label={`حذف التحدي ${c.title}`} onClick={() => update(selected.id, (x) => ({ ...x, customChallenges: x.customChallenges.filter((y) => y.id !== c.id) }))} className="inline-flex h-12 w-12 items-center justify-center rounded-full hover:bg-mint">
                    <X className="h-5 w-5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      ) : null}

      {/* App settings */}
      <Panel as="section" className="no-print space-y-2">
        <h2 className="text-xl text-leaf-deep">إعدادات التطبيق</h2>
        <Toggle id="p-sound" checked={settings.sound} onChange={(v) => updateSettings({ sound: v })} label={t.settings.sound} hint={t.settings.soundHint} />
        <Toggle id="p-motion" checked={settings.motion === "reduced"} onChange={(v) => updateSettings({ motion: v ? "reduced" : "system" })} label={t.settings.motion} hint={t.settings.motionHint} />
        <div className="border-t border-leaf/10 pt-3">
          <h3 className="font-extrabold">رمز سري للوالدين (اختياري)</h3>
          <p className="text-sm text-ink-soft">حاجز بسيط يمنع الأطفال الصغار من الدخول إلى هذه اللوحة. ليس حماية أمنية قوية؛ فأي شخص يستطيع مسح بيانات المتصفح.</p>
          <form
            className="mt-2 flex flex-wrap gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!isValidPin(pin)) return setStatus("الرمز يجب أن يكون من 4 إلى 6 أرقام.");
              await updateSettings({ parentPinHash: await hashPin(pin) });
              setPin("");
              setStatus("تم حفظ الرمز السري.");
            }}
          >
            <label htmlFor="new-pin" className="sr-only">
              رمز جديد
            </label>
            <input id="new-pin" type="password" inputMode="numeric" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="4–6 أرقام" className="min-h-12 w-40 rounded-2xl border-2 border-leaf/20 bg-white px-3 text-center" />
            <Button type="submit" size="sm">
              {settings.parentPinHash ? "تغيير الرمز" : "تعيين الرمز"}
            </Button>
            {settings.parentPinHash ? (
              <Button size="sm" variant="secondary" onClick={() => { void updateSettings({ parentPinHash: null }); setStatus("تمت إزالة الرمز."); }}>
                إزالة الرمز
              </Button>
            ) : null}
          </form>
        </div>
      </Panel>

      {/* Data */}
      <Panel as="section" className="no-print space-y-3">
        <h2 className="text-xl text-leaf-deep">النسخ الاحتياطي والبيانات</h2>
        <div className="flex flex-wrap gap-2">
          <Button onClick={exportJson} disabled={!profiles.length} data-testid="export-btn">
            <Download className="h-5 w-5" aria-hidden /> تصدير نسخة احتياطية (JSON)
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            <Upload className="h-5 w-5" aria-hidden /> استيراد نسخة احتياطية
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="ملف النسخة الاحتياطية" data-testid="import-input" onChange={(e) => onFile(e.target.files?.[0])} />
          <Button variant="danger" onClick={() => setConfirm({ kind: "wipe" })}>
            <Trash2 className="h-5 w-5" aria-hidden /> حذف جميع البيانات المحلية
          </Button>
        </div>
        <p className="text-sm text-ink-soft">يُتحقق من ملفات الاستيراد قبل استخدامها، ولا يُنفَّذ أي محتوى منها. الاستيراد يستبدل الملفات الحالية على هذا الجهاز.</p>
      </Panel>

      <Modal open={confirm !== null} onClose={() => setConfirm(null)} title="تأكيد">
        <p className="text-lg">
          {confirm?.kind === "reset" && `هل تريد إعادة ضبط تقدم «${confirm.profile.nickname}»؟ ستُحذف النقاط والحديقة والإنجازات.`}
          {confirm?.kind === "delete" && `هل تريد حذف ملف «${confirm.profile.nickname}» نهائياً من هذا الجهاز؟`}
          {confirm?.kind === "wipe" && "هل تريد حذف جميع الملفات والإعدادات من هذا الجهاز؟ لا يمكن التراجع عن ذلك."}
          {confirm?.kind === "import" && `ستُستبدل الملفات الحالية بـ ${confirm.profiles.length} ملف من النسخة الاحتياطية. هل تريد المتابعة؟`}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirm(null)}>
            {t.app.cancel}
          </Button>
          <Button variant={confirm?.kind === "import" ? "primary" : "danger"} onClick={doConfirm} data-testid="confirm-btn">
            {t.app.confirm}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
