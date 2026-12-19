"use client";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Panel, Toggle } from "@/components/ui/misc";
import { availableLocales, useT } from "@/i18n";
import { useApp } from "@/store/app";

export function SettingsView() {
  const t = useT();
  const s = useApp((x) => x.settings);
  const set = useApp((x) => x.updateSettings);
  const [cacheMsg, setCacheMsg] = useState("");
  return (
    <>
      <PageHeader title={t.settings.title} art="profile" />
      <div className="mx-auto max-w-2xl space-y-4">
        <Panel>
          <Toggle id="s-sound" checked={s.sound} onChange={(v) => set({ sound: v })} label={t.settings.sound} hint={t.settings.soundHint} />
          <Toggle id="s-motion" checked={s.motion === "reduced"} onChange={(v) => set({ motion: v ? "reduced" : "system" })} label={t.settings.motion} hint={t.settings.motionHint} />
          <Toggle id="s-text" checked={s.textSize === "large"} onChange={(v) => set({ textSize: v ? "large" : "normal" })} label={t.settings.textSize} />
          <Toggle id="s-narr" checked={s.narration} onChange={(v) => set({ narration: v })} label={t.settings.narration} hint={t.settings.narrationHint} />
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="font-bold">{t.settings.numerals}</span>
            <div className="flex gap-2" role="group" aria-label={t.settings.numerals}>
              {(["latn", "arab"] as const).map((n) => (
                <button key={n} type="button" aria-pressed={s.numerals === n} onClick={() => set({ numerals: n })} className={`min-h-12 min-w-16 rounded-full font-bold ${s.numerals === n ? "bg-leaf-strong text-white" : "bg-mint"}`}>
                  {n === "latn" ? t.settings.numeralsLatn : t.settings.numeralsArab}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="font-bold">{t.settings.language}</span>
            <span className="rounded-full bg-mint px-4 py-2 font-bold">{availableLocales().map((l) => l.name).join("، ")}</span>
          </div>
        </Panel>
        <Panel>
          <h2 className="text-lg text-leaf-deep">{t.settings.offlineContent}</h2>
          <p className="text-sm text-ink-soft">يحفظ غراس الصفحات والمحتوى التعليمي على جهازك تلقائياً ليعمل دون اتصال. يمكنك حذفه لتوفير المساحة، ولن يتأثر تقدم أطفالك.</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={async () => {
              if ("caches" in window) {
                const keys = await caches.keys();
                await Promise.all(keys.filter((k) => k.startsWith("ghiras-")).map((k) => caches.delete(k)));
              }
              setCacheMsg(t.settings.cacheCleared);
            }}
          >
            {t.settings.clearCache}
          </Button>
          <p aria-live="polite" className="mt-2 text-sm font-bold">
            {cacheMsg}
          </p>
        </Panel>
        <p className="text-center">
          <Link href="/parents/" className="inline-flex min-h-12 items-center font-bold text-leaf-deep underline">
            {t.categories.parents}
          </Link>
        </p>
      </div>
    </>
  );
}
