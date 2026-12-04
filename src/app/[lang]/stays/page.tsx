import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SearchBar } from "@/components/search-bar";
import { StaysBrowser } from "@/components/stays/stays-browser";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/get-dictionary";
import { getListings } from "@/lib/listing-store";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/stays">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { stays } = await getDictionary(lang);
  return pageMetadata(lang, "/stays", {
    title: `${stays.title} · Gudauri Stay`,
    description: stays.metaDescription,
  });
}

export default async function StaysPage({
  params,
  searchParams,
}: PageProps<"/[lang]/stays">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = {
    filters: dict.filters,
    amenities: dict.amenities,
    stays: dict.stays,
  };
  const listings = await getListings();

  return (
    <div className="px-4 pt-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Suspense fallback={<Search lang={lang} dict={dict} />}>
          <SearchFromUrl lang={lang} dict={dict} searchParams={searchParams} />
        </Suspense>
      </div>
      <Suspense>
        <StaysBrowser listings={listings} lang={lang} t={t} />
      </Suspense>
    </div>
  );
}

async function SearchFromUrl({
  lang,
  dict,
  searchParams,
}: {
  lang: Locale;
  dict: Dictionary;
  searchParams: PageProps<"/[lang]/stays">["searchParams"];
}) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;
  const initial = {
    checkIn: one(sp.checkin),
    checkOut: one(sp.checkout),
    adults: Number(one(sp.adults)) || 0,
    children: Number(one(sp.children)) || 0,
  };
  return <Search lang={lang} dict={dict} initial={initial} />;
}

function Search({
  lang,
  dict,
  initial,
}: {
  lang: Locale;
  dict: Dictionary;
  initial?: Parameters<typeof SearchBar>[0]["initial"];
}) {
  return (
    <SearchBar
      key={JSON.stringify(initial ?? {})}
      lang={lang}
      t={dict.search}
      guestForms={dict.stays.guests}
      initial={initial}
      keepFilters
    />
  );
}
