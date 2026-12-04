import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { getListings } from "@/lib/listing-store";
import { services } from "@/lib/services";
import { siteUrl } from "@/lib/site";

/**
 * Every public page in every language, for Google and other search engines. Each entry also lists
 * the same page in the other languages. Apartments come from the database, so a new (visible)
 * apartment appears here on its own.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = await getListings();
  const pages: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/stays", priority: 0.9 },
    ...listings.map((l) => ({ path: `/stays/${l.id}`, priority: 0.8 })),
    { path: "/services", priority: 0.6 },
    ...services.map((s) => ({ path: `/services/${s.slug}`, priority: 0.5 })),
    { path: "/owners", priority: 0.5 },
    { path: "/contact", priority: 0.5 },
  ];
  return pages.flatMap(({ path, priority }) =>
    locales.map((lang) => ({
      url: `${siteUrl}/${lang}${path}`,
      changeFrequency: "weekly" as const,
      priority,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [l, `${siteUrl}/${l}${path}`]),
        ),
      },
    })),
  );
}
