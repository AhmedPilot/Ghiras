"use client";
import { CheckCircle2, Circle, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button, LinkButton } from "@/components/ui/Button";
import { MascotBubble } from "@/components/ui/MascotBubble";
import { Panel } from "@/components/ui/misc";
import { challengeTemplates } from "@/content";
import type { ChallengeTemplate } from "@/content/schema";
import { dailyChallenges } from "@/lib/challenges";
import { todayKey } from "@/lib/dates";
import { useActiveProfile, useApp } from "@/store/app";
import { activityDoneToday } from "./challengeStatus";

export function ChallengesView() {
  const profile = useActiveProfile();
  const award = useApp((s) => s.award);
  const update = useApp((s) => s.updateProfile);
  const day = todayKey();
  const { scored, offline } = dailyChallenges(challengeTemplates, profile?.ageGroup ?? "buds", profile?.id ?? "guest");
  const log = profile?.challengeLog[day] ?? [];
  const custom = profile?.customChallenges.filter((c) => c.active) ?? [];

  async function complete(c: ChallengeTemplate) {
    if (!profile) return;
    await update(profile.id, (p) => ({ ...p, challengeLog: { ...p.challengeLog, [day]: Array.from(new Set([...(p.challengeLog[day] ?? []), c.id])) } }));
    await award({ key: `challenge:${c.id}`, kind: "challenge", scope: "daily", stat: "challenges" });
  }
  async function logOffline(id: string) {
    if (!profile) return;
    await update(profile.id, (p) => {
      const cur = p.challengeLog[day] ?? [];
      return { ...p, challengeLog: { ...p.challengeLog, [day]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } };
    });
  }

  const doneCount = scored.filter((c) => log.includes(c.id)).length;

  return (
    <div className="space-y-6">
      <MascotBubble mood={doneCount === scored.length ? "celebrating" : "encouraging"}>
        {doneCount === scored.length ? "ما شاء الله! أنهيت تحديات اليوم. استرح الآن، وغداً تحديات جديدة." : "اختر ما تحب من تحديات اليوم. لا بأس إن لم تُكملها كلها!"}
      </MascotBubble>
      <Panel as="section" className="space-y-3">
        <h2 className="text-xl text-leaf-deep">تحديات اليوم التعليمية</h2>
        <ul className="space-y-3">
          {scored.map((c) => {
            const done = log.includes(c.id);
            const ready = activityDoneToday(profile, c);
            return (
              <li key={c.id} className={`flex flex-wrap items-center gap-3 rounded-3xl border-2 p-4 ${done ? "border-leaf bg-mint" : "border-leaf/15 bg-white"}`} data-testid={`challenge-${c.id}`}>
                {done ? <CheckCircle2 className="h-8 w-8 text-leaf" aria-label="مكتمل" /> : <Circle className="h-8 w-8 text-leaf/40" aria-hidden />}
                <div className="flex-1">
                  <p className="text-lg font-extrabold">{c.title}</p>
                  <p className="text-sm text-ink-soft">{c.description}</p>
                </div>
                {done ? (
                  <span className="font-bold text-leaf-deep">أحسنت!</span>
                ) : ready ? (
                  <Button size="sm" variant="sun" onClick={() => complete(c)}>
                    <Sparkles className="h-5 w-5" aria-hidden /> أكملته!
                  </Button>
                ) : (
                  <LinkButton href={c.href} size="sm">
                    ابدأ
                  </LinkButton>
                )}
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-ink-soft">يظهر زر «أكملته!» بعد إنجاز النشاط المطلوب اليوم.</p>
      </Panel>

      <Panel as="section" className="space-y-3">
        <h2 className="text-xl text-leaf-deep">نشاط اختياري خارج الشاشة</h2>
        <p className="text-sm text-ink-soft">هذه الأنشطة اختيارية تماماً، ولا تُحتسب عليها نقاط. لا تحتاج أن تخبرنا عنها، فهي بينك وبين أسرتك.</p>
        {[...offline, ...custom.map((c) => ({ id: c.id, title: c.title, description: "تحدٍّ خاص من والديك", kind: "offline" as const }))].map((c) => {
          const done = log.includes(c.id);
          return (
            <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-3xl bg-[#FFF1E8] p-4">
              <div className="flex-1">
                <p className="font-extrabold">{c.title}</p>
                <p className="text-sm text-ink-soft">{c.description}</p>
              </div>
              <Button size="sm" variant={done ? "primary" : "secondary"} onClick={() => logOffline(c.id)} disabled={!profile} aria-pressed={done}>
                {done ? "فعلتها" : "فعلتها؟"}
              </Button>
            </div>
          );
        })}
      </Panel>
      <p className="text-center text-sm">
        <Link href="/parents/" className="inline-flex min-h-12 items-center gap-1 font-bold text-ink-soft underline">
          <Plus className="h-4 w-4" aria-hidden /> للوالدين: أضيفوا تحديات خاصة من لوحة الوالدين
        </Link>
      </p>
    </div>
  );
}
