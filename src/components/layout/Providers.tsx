"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Celebration } from "@/components/ui/Celebration";
import { useT } from "@/i18n";
import { useApp } from "@/store/app";

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

/** Boots local storage, applies accessibility settings and registers the service worker. */
export function Providers({ children }: { children: React.ReactNode }) {
  const init = useApp((s) => s.init);
  const settings = useApp((s) => s.settings);
  const storageError = useApp((s) => s.storageError);
  const t = useT();
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    void init();
  }, [init]);

  useEffect(() => {
    const el = document.documentElement;
    el.dataset.motion = settings.motion === "reduced" ? "reduced" : "system";
    el.dataset.text = settings.textSize;
  }, [settings.motion, settings.textSize]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let reloading = false;
    // The first install also fires controllerchange (clients.claim); only reload for real updates.
    const hadController = !!navigator.serviceWorker.controller;
    const onControllerChange = () => {
      if (reloading || !hadController) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        // A new version waits until the family chooses to update, so nobody loses an activity mid-way.
        if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          nw?.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) setWaiting(nw);
          });
        });
      })
      .catch(() => undefined);
    return () => navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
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
      {waiting ? (
        <div role="status" className="no-print fixed inset-x-3 bottom-24 z-[60] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-leaf-deep px-4 py-3 text-sm font-bold text-white shadow-lg lg:bottom-6" data-testid="update-banner">
          <span>{t.app.updateReady}</span>
          <button type="button" className="min-h-12 rounded-xl bg-white px-4 font-extrabold text-leaf-deep" onClick={() => waiting.postMessage({ type: "SKIP_WAITING" })}>
            {t.app.updateNow}
          </button>
        </div>
      ) : null}
      {children}
      <Celebration />
    </>
  );
}
