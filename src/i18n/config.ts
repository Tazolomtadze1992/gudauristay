export const locales = ["en", "ka", "ru"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeLabels: Record<Locale, { short: string; name: string }> = {
  ka: { short: "GEO", name: "ქართული" },
  en: { short: "ENG", name: "English" },
  ru: { short: "RUS", name: "Русский" },
};

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Picks the right plural form, e.g. plural(3, { one: "guest", other: "guests" }, "en"). */
export function plural(
  n: number,
  forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string },
  locale: Locale,
) {
  const rule = new Intl.PluralRules(locale).select(n);
  return forms[rule] ?? forms.other;
}
