import { PreviewBanner } from "@/components/ui/misc";

export default function BareLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PreviewBanner />
      <main id="main" className="min-h-dvh">
        {children}
      </main>
    </>
  );
}
