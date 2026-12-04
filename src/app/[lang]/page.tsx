import { notFound } from "next/navigation";
import { Hero } from "@/components/home/hero";
import { OwnersSection } from "@/components/home/owners-section";
import { ServicesSection } from "@/components/home/services-section";
import { StaysSection } from "@/components/home/stays-section";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { JsonLd } from "@/components/json-ld";
import { getListings } from "@/lib/listing-store";
import { businessData, pageMetadata } from "@/lib/seo";
import { defaultContacts } from "@/lib/site";
import { getContacts, getSitePhotos } from "@/lib/site-content";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = await getDictionary(lang);
  return pageMetadata(lang, "", {
    title: meta.title,
    description: meta.description,
  });
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const [listings, contacts, photos] = await Promise.all([
    getListings(),
    getContacts(),
    getSitePhotos(),
  ]);

  return (
    <>
      <JsonLd
        data={businessData(lang, {
          description: dict.meta.description,
          image: photos.hero?.[0],
          prices: listings.map((l) => l.priceUsd),
          contacts,
          defaults: defaultContacts,
        })}
      />
      <Hero lang={lang} dict={dict} />
      <StaysSection lang={lang} dict={dict} />
      <ServicesSection lang={lang} dict={dict} />
      <OwnersSection lang={lang} dict={dict} />
    </>
  );
}
