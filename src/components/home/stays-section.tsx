import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getListings } from "@/lib/listing-store";
import { ListingCard } from "../listing-card";
import { SectionHeading } from "../section-heading";

export async function StaysSection({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const listings = await getListings();
  // Every apartment hidden (e.g. while the owner sets prices): leave the section out.
  if (!listings.length) return null;
  return (
    <section id="stays" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 sm:pt-24">
      <SectionHeading title={dict.stays.title} link={{ href: `/${lang}/stays`, label: dict.stays.all }} hideTitle />
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {listings.map((l, i) => (
          <ListingCard key={l.id} listing={l} lang={lang} t={dict.stays} priority={i < 4} />
        ))}
      </div>
    </section>
  );
}
