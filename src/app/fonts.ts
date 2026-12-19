/**
 * Self-hosted fonts via next/font/local. next/font generates size-adjusted
 * fallback faces, which removes the layout shift that plain @font-face swap
 * caused (measured CLS ≈ 0.25 before). Files come from @fontsource (OFL-1.1).
 * Latin and Arabic subsets are separate families stacked per glyph.
 */
import localFont from "next/font/local";


export const cairoAr = localFont({
  src: [
    { path: "../../node_modules/@fontsource/cairo/files/cairo-arabic-700-normal.woff2", weight: "700" },
    { path: "../../node_modules/@fontsource/cairo/files/cairo-arabic-800-normal.woff2", weight: "800" },
  ],
  variable: "--f-cairo-ar",
  display: "swap",
  adjustFontFallback: "Arial",
});
export const cairoLat = localFont({
  src: [
    { path: "../../node_modules/@fontsource/cairo/files/cairo-latin-700-normal.woff2", weight: "700" },
    { path: "../../node_modules/@fontsource/cairo/files/cairo-latin-800-normal.woff2", weight: "800" },
  ],
  variable: "--f-cairo-lat",
  display: "swap",
  preload: false,
  // No generated fallback here: it would catch Arabic glyphs before the Arabic family.
  adjustFontFallback: false,
});
export const tajawalAr = localFont({
  src: [
    { path: "../../node_modules/@fontsource/tajawal/files/tajawal-arabic-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/tajawal/files/tajawal-arabic-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/tajawal/files/tajawal-arabic-700-normal.woff2", weight: "700" },
  ],
  variable: "--f-tajawal-ar",
  display: "swap",
  adjustFontFallback: "Arial",
});
export const tajawalLat = localFont({
  src: [
    { path: "../../node_modules/@fontsource/tajawal/files/tajawal-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/tajawal/files/tajawal-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/tajawal/files/tajawal-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--f-tajawal-lat",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
export const kufi = localFont({
  src: [{ path: "../../node_modules/@fontsource/noto-kufi-arabic/files/noto-kufi-arabic-arabic-800-normal.woff2", weight: "800" }],
  variable: "--f-kufi",
  display: "swap",
  preload: false,
  adjustFontFallback: "Arial",
});
export const amiri = localFont({
  src: [
    { path: "../../node_modules/@fontsource/amiri/files/amiri-arabic-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/amiri/files/amiri-arabic-700-normal.woff2", weight: "700" },
  ],
  variable: "--f-amiri",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});
export const amiriQuran = localFont({
  src: [{ path: "../../node_modules/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2", weight: "400" }],
  variable: "--f-amiri-quran",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
});

export const fontVariables = [cairoAr, cairoLat, tajawalAr, tajawalLat, kufi, amiri, amiriQuran].map((f) => f.variable).join(" ");
