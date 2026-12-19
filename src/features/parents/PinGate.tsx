"use client";
import { Lock } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/misc";
import { verifyPin } from "@/lib/pin";
import { useApp } from "@/store/app";

let unlockedThisSession = false;

/** Casual barrier for young children. Not strong security (documented in SECURITY.md). */
export function PinGate({ children }: { children: ReactNode }) {
  const hash = useApp((s) => s.settings.parentPinHash);
  const ready = useApp((s) => s.ready);
  const [ok, setOk] = useState(unlockedThisSession);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState(false);
  if (!ready) return null;
  if (!hash || ok) return <>{children}</>;
  return (
    <Panel className="mx-auto max-w-sm space-y-4 text-center">
      <Lock className="mx-auto h-12 w-12 text-leaf" aria-hidden />
      <h1 className="text-2xl text-leaf-deep">لوحة الوالدين</h1>
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await verifyPin(pin, hash)) {
            unlockedThisSession = true;
            setOk(true);
          } else {
            setErr(true);
            setPin("");
          }
        }}
      >
        <label htmlFor="pin" className="block font-bold">
          أدخل الرمز السري
        </label>
        <input id="pin" inputMode="numeric" autoComplete="off" type="password" maxLength={6} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} className="min-h-14 w-full rounded-2xl border-2 border-leaf/30 text-center text-2xl tracking-[0.5em]" aria-describedby={err ? "pin-err" : undefined} />
        {err ? (
          <p id="pin-err" role="alert" className="font-bold text-[#b33]">
            الرمز غير صحيح.
          </p>
        ) : null}
        <Button type="submit" className="w-full">
          دخول
        </Button>
      </form>
      <p className="text-xs text-ink-soft">نسيت الرمز؟ يمكن مسح بيانات الموقع من إعدادات المتصفح، وسيؤدي ذلك إلى حذف كل التقدم المحفوظ.</p>
    </Panel>
  );
}
