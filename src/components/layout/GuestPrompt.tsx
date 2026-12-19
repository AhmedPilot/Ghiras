"use client";
import { useRouter } from "next/navigation";
import { Nabta } from "@/components/illustrations/Nabta";
import { Button, LinkButton } from "@/components/ui/Button";
import { useT } from "@/i18n";
import { useApp } from "@/store/app";

/** Shown when no profile is active: start instantly as a guest, or create/select a profile. */
export function GuestPrompt() {
  const t = useT();
  const addProfile = useApp((s) => s.addProfile);
  const profiles = useApp((s) => s.profiles);
  const router = useRouter();
  return (
    <div className="mb-6 flex flex-col items-center gap-3 rounded-[var(--radius-blob)] bg-white p-4 shadow-[var(--shadow-soft)] sm:flex-row" data-testid="guest-prompt">
      <Nabta mood="welcoming" className="h-16 w-16 shrink-0" />
      <p className="flex-1 text-center font-bold text-leaf-deep sm:text-start">{t.home.noProfile}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          size="sm"
          onClick={async () => {
            await addProfile({ nickname: t.profiles.guest, ageGroup: "buds", avatar: "sun", isGuest: true });
            router.refresh();
          }}
        >
          {t.onboarding.guest}
        </Button>
        <LinkButton href={profiles.length ? "/profiles/" : "/onboarding/"} variant="secondary" size="sm">
          {profiles.length ? t.profiles.title : t.profiles.add}
        </LinkButton>
      </div>
    </div>
  );
}
