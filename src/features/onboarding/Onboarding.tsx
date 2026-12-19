"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AVATARS, AVATAR_LABELS, Avatar } from "@/components/illustrations/Avatar";
import { GrowthStage } from "@/components/illustrations/GrowthStage";
import { Logo } from "@/components/illustrations/Logo";
import { Nabta } from "@/components/illustrations/Nabta";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/misc";
import { AGE_GROUPS, type AgeGroup } from "@/content/schema";
import { useT } from "@/i18n";
import { sanitizeNickname } from "@/lib/profile";
import type { ThemeKey } from "@/lib/types";
import { useApp } from "@/store/app";

const THEMES: { key: ThemeKey; colors: [string, string] }[] = [
  { key: "garden", colors: ["#26966B", "#DDF6E8"] },
  { key: "sky", colors: ["#74C9F4", "#E5F5FF"] },
  { key: "sunset", colors: ["#FF9F68", "#FFF1CC"] },
];

export function Onboarding() {
  const t = useT();
  const router = useRouter();
  const addProfile = useApp((s) => s.addProfile);
  const [step, setStep] = useState(0);
  const [nickname, setNickname] = useState("");
  const [age, setAge] = useState<AgeGroup | null>(null);
  const [avatar, setAvatar] = useState<string>("tulip");
  const [theme, setTheme] = useState<ThemeKey>("garden");
  const [busy, setBusy] = useState(false);
  const total = 5;

  const canNext = step === 0 || (step === 1 && sanitizeNickname(nickname).length >= 2) || (step === 2 && age) || step === 3 || step === 4;

  async function finish(guest = false) {
    setBusy(true);
    await addProfile(
      guest ? { nickname: t.profiles.guest, ageGroup: "buds", avatar: "sun", isGuest: true } : { nickname, ageGroup: age ?? "buds", avatar, theme },
    );
    router.push("/home/");
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 py-6">
      <div className="flex items-center justify-between">
        <Link href="/" aria-label="غراس — الصفحة الرئيسية" className="rounded-2xl">
          <Logo />
        </Link>
        <Button variant="ghost" size="sm" onClick={() => finish(true)} disabled={busy} data-testid="guest-button">
          {t.onboarding.guest}
        </Button>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <ProgressBar value={(step + 1) / total} label={`${t.onboarding.step} ${step + 1} ${t.onboarding.of} ${total}`} />
        <span className="shrink-0 text-sm font-bold text-ink-soft">
          {step + 1}/{total}
        </span>
      </div>

      <section className="mt-6 flex flex-1 flex-col rounded-[2.5rem] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8" aria-live="polite">
        {step === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Nabta mood="welcoming" className="h-44 w-44" title="نبتة" />
            <h1 className="mt-2 text-4xl text-leaf-deep">{t.onboarding.welcome}</h1>
            <p className="mt-3 max-w-md text-lg leading-8">{t.onboarding.welcomeText}</p>
            <p className="mt-5 rounded-2xl bg-sky-soft p-3 text-sm leading-7 text-ink-soft">{t.onboarding.forParents}</p>
          </div>
        )}
        {step === 1 && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Nabta mood="thinking" className="h-32 w-32" />
            <h1 className="mt-2 text-3xl text-leaf-deep">{t.onboarding.nicknameTitle}</h1>
            <label htmlFor="nickname" className="mt-4 block font-bold">
              {t.onboarding.nicknameLabel}
            </label>
            <input
              id="nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value.slice(0, 20))}
              maxLength={20}
              autoComplete="off"
              aria-describedby="nickname-hint"
              className="mt-2 min-h-14 w-full max-w-sm rounded-2xl border-2 border-leaf/30 bg-cream px-5 text-center text-2xl font-bold focus:border-leaf focus:outline-none"
              placeholder="مثال: عمر"
            />
            <p id="nickname-hint" className="mt-2 text-sm text-ink-soft">
              {t.onboarding.nicknameHint}
            </p>
          </div>
        )}
        {step === 2 && (
          <fieldset className="flex flex-1 flex-col justify-center">
            <legend className="mb-4 w-full text-center text-3xl font-extrabold text-leaf-deep">{t.onboarding.ageTitle}</legend>
            <div className="grid grid-cols-2 gap-3">
              {AGE_GROUPS.map((a, i) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={age === a}
                  onClick={() => setAge(a)}
                  className={`flex flex-col items-center rounded-3xl border-4 p-3 transition ${age === a ? "border-leaf bg-mint" : "border-transparent bg-cream hover:border-leaf/30"}`}
                >
                  <GrowthStage level={[1, 3, 4, 6][i]} className="h-20 w-20" />
                  <span className="text-xl font-extrabold text-leaf-deep">{t.ages[a].name}</span>
                  <span className="font-bold text-ink-soft">{t.ages[a].range}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}
        {step === 3 && (
          <fieldset className="flex flex-1 flex-col justify-center">
            <legend className="mb-4 w-full text-center text-3xl font-extrabold text-leaf-deep">{t.onboarding.avatarTitle}</legend>
            <div className="grid grid-cols-4 gap-3">
              {AVATARS.map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={avatar === a}
                  aria-label={AVATAR_LABELS[a]}
                  onClick={() => setAvatar(a)}
                  className={`rounded-full p-1 transition ${avatar === a ? "scale-110 ring-4 ring-leaf" : "hover:scale-105"}`}
                >
                  <Avatar name={a} className="h-full w-full" />
                </button>
              ))}
            </div>
          </fieldset>
        )}
        {step === 4 && (
          <fieldset className="flex flex-1 flex-col items-center justify-center text-center">
            <Avatar name={avatar} className="h-24 w-24" />
            <p className="mt-2 text-2xl font-extrabold text-leaf-deep">{sanitizeNickname(nickname)}</p>
            <legend className="sr-only">{t.onboarding.themeTitle}</legend>
            <p className="mt-4 text-xl font-bold" aria-hidden>
              {t.onboarding.themeTitle}
            </p>
            <div className="mt-3 flex gap-3">
              {THEMES.map((th) => (
                <button
                  key={th.key}
                  type="button"
                  aria-pressed={theme === th.key}
                  onClick={() => setTheme(th.key)}
                  className={`flex min-h-12 flex-col items-center gap-1 rounded-3xl p-3 ${theme === th.key ? "ring-4 ring-leaf" : ""}`}
                  style={{ background: th.colors[1] }}
                >
                  <span className="h-10 w-10 rounded-full" style={{ background: th.colors[0] }} />
                  <span className="text-sm font-bold">{t.onboarding.themes[th.key]}</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}
      </section>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || busy}>
          <ChevronRight className="h-5 w-5" aria-hidden />
          {t.app.previous}
        </Button>
        {step < total - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
            {t.app.next}
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </Button>
        ) : (
          <Button variant="sun" size="lg" onClick={() => finish(false)} disabled={busy}>
            {t.onboarding.finish}
          </Button>
        )}
      </div>
    </div>
  );
}
