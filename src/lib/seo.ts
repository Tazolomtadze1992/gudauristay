import "server-only";
import type { Metadata } from "next";
import { locales, type Locale } from "@/i18n/config";
import { getSitePhotos } from "./site-content";
import { site, siteUrl, type Contacts } from "./site";

/** Open Graph language codes, so link previews and Google know each page's language. */
const ogLocale: Record<Locale, string> = {
  en: "en_US",
  ka: "ka_GE",
  ru: "ru_RU",
};

/** The same page in every language: `/en/stays`, `/ka/stays`, … (path is "" for the home page). */
export function languageLinks(path: string) {
  return {
    ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
    "x-default": `/en${path}`,
  };
}

/** Full address of a page or photo, for structured data. */
export const absolute = (pathOrUrl: string) =>
  pathOrUrl.startsWith("http") ? pathOrUrl : `${siteUrl}${pathOrUrl}`;

/**
 * Everything search engines and link previews read for one page: title, description, its own
 * address (canonical), the same page in the other languages, and a preview photo.
 */
export async function pageMetadata(
  lang: Locale,
  path: string,
  {
    title,
    description,
    images,
  }: { title: string; description: string; images?: string[] },
): Promise<Metadata> {
  const photos = images?.length ? images : (await getSitePhotos()).hero;
  const preview = photos
    .slice(0, 1)
    .map((url) => ({ url: absolute(url), alt: title }));
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}${path}`,
      languages: languageLinks(path),
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      url: `/${lang}${path}`,
      title,
      description,
      locale: ogLocale[lang],
      alternateLocale: locales
        .filter((l) => l !== lang)
        .map((l) => ogLocale[l]),
      images: preview,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: preview.map((p) => p.url),
    },
  };
}

/* ------------------------------------------------------------------ structured data */
// schema.org data Google reads directly: https://developers.google.com/search/docs/appearance/structured-data

const businessId = `${siteUrl}/#business`;
const gudauri = {
  "@type": "PostalAddress",
  addressLocality: "Gudauri",
  addressRegion: "Mtskheta-Mtianeti",
  addressCountry: "GE",
};

/** The business behind the site, for the home page: where it is, prices, how to reach it. */
export function businessData(
  lang: Locale,
  {
    description,
    image,
    prices,
    contacts,
    defaults,
  }: {
    description: string;
    image?: string;
    prices: number[];
    contacts: Contacts;
    defaults: Contacts;
  },
) {
  // Placeholder contact details are left out until the owner saves his real ones.
  const real = (k: "phone" | "email" | "instagram" | "facebook") =>
    contacts[k] && contacts[k] !== defaults[k] ? contacts[k] : undefined;
  const instagram = real("instagram");
  const facebook = real("facebook");
  const priced = prices.filter((p) => p > 0);
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": businessId,
    name: site.name,
    url: `${siteUrl}/${lang}`,
    description,
    image: image ? absolute(image) : undefined,
    address: gudauri,
    geo: { "@type": "GeoCoordinates", latitude: 42.4628, longitude: 44.4728 },
    priceRange: priced.length
      ? `$${Math.min(...priced)}–$${Math.max(...priced)}`
      : undefined,
    currenciesAccepted: "USD, GEL",
    availableLanguage: ["en", "ka", "ru"],
    telephone: real("phone"),
    email: real("email"),
    sameAs: [
      instagram && `https://www.instagram.com/${instagram}`,
      facebook && `https://www.facebook.com/${facebook}`,
    ].filter(Boolean),
  };
}

/** One apartment, plus the Home › Stays › Apartment trail Google can show under the result. */
export function apartmentData(a: {
  lang: Locale;
  id: string;
  title: string;
  description: string;
  images: string[];
  bedrooms: number;
  bathrooms: number;
  guests: number;
  location: { lat: number; lng: number };
  amenities: string[];
  breadcrumb: { home: string; stays: string };
}) {
  const url = `${siteUrl}/${a.lang}/stays/${a.id}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "Apartment",
      "@id": `${url}#apartment`,
      name: a.title,
      description: a.description,
      url,
      image: a.images.slice(0, 8).map(absolute),
      numberOfRooms: Math.max(1, a.bedrooms),
      numberOfBedrooms: a.bedrooms,
      numberOfBathroomsTotal: a.bathrooms,
      occupancy: { "@type": "QuantitativeValue", maxValue: a.guests },
      amenityFeature: a.amenities.map((name) => ({
        "@type": "LocationFeatureSpecification",
        name,
        value: true,
      })),
      address: gudauri,
      geo: {
        "@type": "GeoCoordinates",
        latitude: a.location.lat,
        longitude: a.location.lng,
      },
      containedInPlace: { "@id": businessId },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: a.breadcrumb.home,
          item: `${siteUrl}/${a.lang}`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: a.breadcrumb.stays,
          item: `${siteUrl}/${a.lang}/stays`,
        },
        { "@type": "ListItem", position: 3, name: a.title, item: url },
      ],
    },
  ];
}
