import type { Metadata, Viewport } from "next";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/500.css";
import "@fontsource/tajawal/700.css";
import "@fontsource/noto-kufi-arabic/800.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "@fontsource/amiri-quran/400.css";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";

export const metadata: Metadata = {
  metadataBase: new URL("https://ghiras.example"),
  title: { default: "غِراس — نغرس اليوم ليُزهر الغد", template: "%s | غِراس" },
  description: "غراس منصة تعليمية إسلامية مجانية للأطفال: القرآن والصلاة والأخلاق من خلال القصص والألعاب والتحديات اليومية. بلا إعلانات، بلا تسجيل، وتعمل دون إنترنت.",
  applicationName: "غِراس",
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192" }], apple: "/icons/apple-touch-icon.png" },
  openGraph: { title: "غِراس", description: "نغرس اليوم ليُزهر الغد — منصة تعليمية إسلامية مجانية للأطفال", locale: "ar", type: "website" },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#26966B",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
