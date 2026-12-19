import type { Settings } from "./types";

export function formatNumber(n: number, numerals: Settings["numerals"] = "latn"): string {
  return new Intl.NumberFormat(numerals === "arab" ? "ar-EG" : "ar-u-nu-latn").format(n);
}
