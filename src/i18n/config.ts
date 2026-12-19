/**
 * Locale registry. Only locales with `available: true` are offered to users.
 * Planned locales are listed so the architecture (RTL/LTR, fonts, content
 * folders) is ready, but unfinished languages are never shown as options.
 */
export type LocaleConfig = { code: string; name: string; dir: "rtl" | "ltr"; available: boolean };

export const LOCALES: LocaleConfig[] = [
  { code: "ar", name: "العربية", dir: "rtl", available: true },
  { code: "en", name: "English", dir: "ltr", available: false },
  { code: "fr", name: "Français", dir: "ltr", available: false },
  { code: "ur", name: "اردو", dir: "rtl", available: false },
  { code: "id", name: "Bahasa Indonesia", dir: "ltr", available: false },
  { code: "tr", name: "Türkçe", dir: "ltr", available: false },
  { code: "sw", name: "Kiswahili", dir: "ltr", available: false },
];

export const DEFAULT_LOCALE = "ar";
export const availableLocales = () => LOCALES.filter((l) => l.available);
