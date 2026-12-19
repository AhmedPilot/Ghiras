"use client";
import { useRouter } from "next/navigation";
import { Nabta } from "@/components/illustrations/Nabta";
import { Button, LinkButton } from "@/components/ui/Button";
import { useT } from "@/i18n";
import { useApp } from "@/store/app";

/** Shown when no profile is active: start instantly as a guest, or create/select a profile. */
export function GuestPrompt({ onDismiss }: { onDismiss: () => void }) {
  const t = useT();
  const addProfile = useApp((s) => s.addProfile);
  const profiles = useApp((s) => s.profiles);
  const router = useRouter();
  return (
    <div role="region" aria-label={t.home.noProfile} className="no-print fixed inset-x-3 bottom-24 z-40 mx-auto flex max-w-xl flex-col items-center gap-3 rounded-[var(--radius-blob)] bg-white p-4 shadow-[var(--shadow-float)] ring-1 ring-leaf/15 sm:flex-row md:bottom-6" data-testid="guest-prompt">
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
        <Button variant="ghost" size="sm" onClick={onDismiss}>
          {t.app.later}
        </Button>
      </div>
    </div>
  );
}
