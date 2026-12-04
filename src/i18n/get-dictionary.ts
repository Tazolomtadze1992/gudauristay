import "server-only";
import { applyTextOverrides, getStoredSiteContent } from "@/lib/site-content";
import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en").then((m) => m.default),
  ka: () => import("./dictionaries/ka").then((m) => m.default),
  ru: () => import("./dictionaries/ru").then((m) => m.default),
};

/** The site's texts in one language, with the owner's edits from /admin/site laid over them. */
export async function getDictionary(locale: Locale): Promise<Dictionary> {
  const [dict, content] = await Promise.all([dictionaries[locale](), getStoredSiteContent()]);
  return applyTextOverrides(dict, locale, content.texts);
}

export type { Dictionary };
