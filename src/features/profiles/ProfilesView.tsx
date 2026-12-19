"use client";
import { Plus, Settings, Star, Target, Heart, Trophy } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar } from "@/components/illustrations/Avatar";
import { Nabta } from "@/components/illustrations/Nabta";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button, LinkButton } from "@/components/ui/Button";
import { EmptyState, Num } from "@/components/ui/misc";
import { levelForPoints } from "@/config/garden";
import { useT } from "@/i18n";
import { useApp } from "@/store/app";

export function ProfilesView() {
  const t = useT();
  const router = useRouter();
  const profiles = useApp((s) => s.profiles);
  const activeId = useApp((s) => s.settings.activeProfileId);
  const setActive = useApp((s) => s.setActive);
  const addProfile = useApp((s) => s.addProfile);
  const ready = useApp((s) => s.ready);

  if (!ready) return <div className="h-64 animate-pulse rounded-[2rem] bg-white/60" />;

  return (
    <>
      <PageHeader title={t.profiles.title} art="profile" />
      {profiles.length === 0 ? (
        <EmptyState title={t.profiles.empty} art={<Nabta mood="welcoming" className="h-28 w-28" />}>
          <div className="flex flex-wrap justify-center gap-2">
            <LinkButton href="/onboarding/">{t.profiles.add}</LinkButton>
            <Button
              variant="secondary"
              onClick={async () => {
                await addProfile({ nickname: t.profiles.guest, ageGroup: "buds", avatar: "sun", isGuest: true });
                router.push("/home/");
              }}
            >
              {t.onboarding.guest}
            </Button>
          </div>
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" data-testid="profile-list">
          {profiles.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={async () => {
                  await setActive(p.id);
                  router.push("/home/");
                }}
                aria-current={p.id === activeId ? "true" : undefined}
                className={`flex w-full flex-col items-center gap-2 rounded-[2rem] bg-white p-5 shadow-[var(--shadow-soft)] transition hover:-translate-y-1 ${p.id === activeId ? "ring-4 ring-leaf" : ""}`}
              >
                <Avatar name={p.avatar} className="h-24 w-24" />
                <span className="text-xl font-extrabold text-leaf-deep">{p.nickname}</span>
                <span className="text-sm font-bold text-ink-soft">
                  {p.isGuest ? t.profiles.guest : t.ages[p.ageGroup].name} • {levelForPoints(p.points).name}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sun/70 px-3 font-bold">
                  <Star className="h-4 w-4" aria-hidden /> <Num value={p.points} />
                </span>
              </button>
            </li>
          ))}
          <li>
            <Link href="/onboarding/" className="flex h-full min-h-52 flex-col items-center justify-center gap-2 rounded-[2rem] border-4 border-dashed border-leaf/30 p-5 font-extrabold text-leaf-deep hover:bg-white">
              <Plus className="h-12 w-12" aria-hidden />
              {t.profiles.add}
            </Link>
          </li>
        </ul>
      )}

      {activeId ? (
        <nav aria-label="حسابي" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { href: "/achievements/", label: t.categories.achievements, Icon: Trophy },
            { href: "/favorites/", label: t.categories.favorites, Icon: Heart },
            { href: "/challenges/", label: t.categories.challenges, Icon: Target },
            { href: "/settings/", label: t.settings.title, Icon: Settings },
          ].map(({ href, label, Icon }) => (
            <Link key={href} href={href} className="flex min-h-16 items-center justify-center gap-2 rounded-3xl bg-white font-bold text-leaf-deep shadow-[var(--shadow-soft)] hover:bg-mint">
              <Icon className="h-6 w-6" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
      ) : null}
      <p className="mt-6 text-center">
        <Link href="/parents/" className="inline-flex min-h-12 items-center font-bold text-ink-soft underline">
          {t.profiles.manage} ({t.categories.parents})
        </Link>
      </p>
    </>
  );
}
