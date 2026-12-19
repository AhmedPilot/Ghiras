"use client";
import { useEffect, useState } from "react";
import { Celebration } from "@/components/ui/Celebration";
import { useT } from "@/i18n";
import { useApp } from "@/store/app";

/** Boots local storage, applies accessibility settings and registers the service worker. */
export function Providers({ children }: { children: React.ReactNode }) {
  const init = useApp((s) => s.init);
  const settings = useApp((s) => s.settings);
  const storageError = useApp((s) => s.storageError);
  const t = useT();
  const [online, setOnline] = useState(true);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    const el = document.documentElement;
    el.dataset.motion = settings.motion === "reduced" ? "reduced" : "system";
    el.dataset.text = settings.textSize;
  }, [settings.motion, settings.textSize]);

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  return (
    <>
      {!online ? (
        <div role="status" className="no-print fixed inset-x-0 top-0 z-[60] bg-ink px-4 py-2 text-center text-sm font-bold text-white" data-testid="offline-indicator">
          {t.app.offline}
        </div>
      ) : null}
      {storageError ? (
        <div role="alert" className="no-print bg-peach/20 px-4 py-2 text-center text-sm font-bold">
          {t.app.storageError}
        </div>
      ) : null}
      {children}
      <Celebration />
    </>
  );
}
