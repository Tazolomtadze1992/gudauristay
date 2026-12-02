import type { Locale } from "@/i18n/config";

const units: Record<Locale, { m: string; km: string }> = {
  en: { m: "m", km: "km" },
  ka: { m: "მ", km: "კმ" },
  ru: { m: "м", km: "км" },
};

/** Formatted by hand so server and browser always agree (browser Intl data for "ka" varies). */
export function formatDistance(meters: number, lang: Locale) {
  if (meters < 1000) return `${meters} ${units[lang].m}`;
  const km = Math.round(meters / 100) / 10;
  return `${String(km).replace(".", lang === "en" ? "." : ",")} ${units[lang].km}`;
}
