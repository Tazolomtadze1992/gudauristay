import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

export function navLinks(lang: Locale, nav: Dictionary["nav"]) {
  return [
    { href: `/${lang}/stays`, label: nav.stays },
    { href: `/${lang}/services`, label: nav.services },
    { href: `/${lang}/owners`, label: nav.owners },
    { href: `/${lang}/about`, label: nav.about },
    { href: `/${lang}/contact`, label: nav.contact },
  ];
}
