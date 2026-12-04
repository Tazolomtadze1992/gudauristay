import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CableCar, ChevronRight } from "lucide-react";
import { Amenities } from "@/components/stay/amenities";
import {
  BookingCard,
  MobileBookBar,
  type BookingListing,
} from "@/components/stay/booking-card";
import { Gallery } from "@/components/stay/gallery";
import { LocationMap } from "@/components/stay/location-map";
import { ShareButton } from "@/components/stay/share-button";
import { hasLocale, plural, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/get-dictionary";
import { formatDistance } from "@/lib/format";
import { getAvailability } from "@/lib/availability";
import { getListing, getListings } from "@/lib/listing-store";
import type { Listing } from "@/lib/listings";
import { JsonLd } from "@/components/json-ld";
import { apartmentData, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  const ids = (await getListings()).map((l) => ({ id: l.id }));
  // Cache Components refuses an empty list at build time; while every apartment is hidden, build
  // one placeholder page (it renders "not found", like any unknown apartment).
  return ids.length ? ids : [{ id: "__none__" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/stays/[id]">) {
  const { lang, id } = await params;
  const listing = await getListing(id);
  if (!hasLocale(lang) || !listing) return {};
  return pageMetadata(lang, `/stays/${id}`, {
    title: `${listing.title[lang]} · Gudauri Stay`,
    description: listing.description[lang],
    images: listing.images,
  });
}

export default function StayPage({ params }: PageProps<"/[lang]/stays/[id]">) {
  return (
    <Suspense fallback={<StaySkeleton />}>
      <Stay params={params} />
    </Suspense>
  );
}

async function Stay({
  params,
}: {
  params: PageProps<"/[lang]/stays/[id]">["params"];
}) {
  const { lang, id } = await params;
  if (!hasLocale(lang)) notFound();
  const listing = await getListing(id);
  if (!listing) notFound();
  const dict = await getDictionary(lang);
  const t = dict.stay;
  const title = listing.title[lang];

  const meta = [
    t.entireApartment,
    `${listing.guests} ${plural(listing.guests, dict.stays.guests, lang)}`,
    listing.bedrooms
      ? `${listing.bedrooms} ${plural(listing.bedrooms, dict.stays.bedrooms, lang)}`
      : dict.stays.studio,
    `${listing.beds} ${plural(listing.beds, dict.stays.beds, lang)}`,
    `${listing.bathrooms} ${plural(listing.bathrooms, t.bathrooms, lang)}`,
  ];

  const booking: BookingListing = {
    title,
    priceUsd: listing.priceUsd,
    guests: listing.guests,
  };
  const bookingDict = { stay: t, search: dict.search, stays: dict.stays };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8">
      <JsonLd
        data={apartmentData({
          lang,
          id: listing.id,
          title,
          description: listing.description[lang],
          images: listing.images,
          bedrooms: listing.bedrooms,
          bathrooms: listing.bathrooms,
          guests: listing.guests,
          location: listing.location,
          amenities: listing.amenities.map((a) => dict.amenities[a]),
          breadcrumb: { home: site.name, stays: dict.nav.stays },
        })}
      />
      <nav
        className="flex items-center gap-1.5 text-sm text-muted"
        aria-label="Breadcrumb"
      >
        <Link href={`/${lang}/stays`} className="hover:text-ink">
          {t.breadcrumb}
        </Link>
        <ChevronRight className="size-3.5" />
        <span>{t.place}</span>
      </nav>

      <div className="mt-3 flex items-start justify-between gap-4">
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight sm:text-[34px]">
          {title}
        </h1>
        <ShareButton title={title} label={t.share} copiedLabel={t.copied} />
      </div>

      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-muted">
        <span className="font-medium text-ink">{t.place}</span>
        {meta.map((m) => (
          <span key={m} className="before:mr-2 before:content-['·']">
            {m}
          </span>
        ))}
        <span className="flex items-center gap-1.5 before:mr-0.5 before:content-['·']">
          <CableCar className="size-4" />
          {formatDistance(listing.gondolaMeters, lang)} {dict.stays.toGondola}
        </span>
      </p>

      <div className="mt-6">
        <Gallery
          images={listing.images}
          title={title}
          t={{
            showAllPhotos: t.showAllPhotos,
            close: t.close,
            photo: t.photo,
            prev: dict.stays.prevPhoto,
            next: dict.stays.nextPhoto,
          }}
        />
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
        <div className="min-w-0">
          <div className="max-w-2xl space-y-4 text-[17px] leading-relaxed text-ink/90">
            {/* The owner separates paragraphs with an empty line. */}
            {listing.description[lang].split(/\n\s*\n/).map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <Section title={t.whatsHere}>
            <Amenities
              items={listing.amenities}
              labels={dict.amenities}
              t={{
                whatsHere: t.whatsHere,
                showAllAmenities: t.showAllAmenities,
                close: t.close,
              }}
            />
          </Section>

          <Section title={t.apartment}>
            <Bullets items={listing.highlights[lang]} />
          </Section>

          <Section title={t.area}>
            <LocationMap
              lat={listing.location.lat}
              lng={listing.location.lng}
              lang={lang}
              place={t.place}
              label={t.approxLocation}
              openLabel={t.openMap}
            />
            <div className="mt-6">
              <Bullets items={areaText(listing, lang, t)} />
            </div>
          </Section>

          <Section title={t.gettingHere}>
            <Paragraph text={t.gettingHereText} />
          </Section>

          <Section title={t.howWeHost}>
            <Paragraph text={t.howWeHostText} />
          </Section>

          <Section title={t.goodToKnow}>
            <Bullets items={t.goodToKnowItems} />
          </Section>

          <Section title={t.houseRules}>
            <Bullets items={t.houseRulesItems} />
          </Section>

          <Section title={t.policies}>
            <div className="grid gap-4 sm:grid-cols-2">
              <PolicyCard title={t.cancellation} text={t.cancellationText} />
              <PolicyCard title={t.payment} text={t.paymentText} />
            </div>
          </Section>
        </div>

        <aside
          id="book"
          className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start"
        >
          <Suspense fallback={<BookingCardShell />}>
            <AvailableBookingCard
              id={listing.id}
              lang={lang}
              listing={booking}
              dict={bookingDict}
            />
          </Suspense>
        </aside>
      </div>

      <MobileBookBar
        priceUsd={listing.priceUsd}
        label={t.checkAvailability}
        perNight={dict.stays.perNight}
        from={t.from}
        lang={lang}
      />
    </div>
  );
}

function areaText(listing: Listing, lang: Locale, t: Dictionary["stay"]) {
  const minutes = String(Math.max(1, Math.round(listing.gondolaMeters / 80)));
  return t.areaText.map((line) =>
    line
      .replace("{distance}", formatDistance(listing.gondolaMeters, lang))
      .replace("{minutes}", minutes),
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-10 border-t border-line pt-10">
      <h2 className="mb-5 text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="max-w-2xl space-y-3 text-[15px] leading-relaxed text-ink/85">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-accent/60" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Paragraph({ text }: { text: string }) {
  return (
    <p className="max-w-2xl text-[15px] leading-relaxed text-ink/85">{text}</p>
  );
}

function PolicyCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl bg-subtle p-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
    </div>
  );
}

/** The booking card, with nights already taken (and special prices) from the owner's calendar. */
async function AvailableBookingCard({
  id,
  ...props
}: { id: string } & Omit<
  React.ComponentProps<typeof BookingCard>,
  "availability"
>) {
  const availability = await getAvailability(id);
  return <BookingCard {...props} availability={availability} />;
}

function BookingCardShell() {
  return (
    <div className="h-[460px] animate-pulse rounded-3xl motion-reduce:animate-none border border-line bg-surface" />
  );
}

function StaySkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 motion-reduce:animate-none pt-8 sm:px-6">
      <div className="h-4 w-32 rounded bg-subtle" />
      <div className="mt-4 h-9 w-2/3 rounded bg-subtle" />
      <div className="mt-6 h-[380px] rounded-3xl bg-subtle lg:h-[460px]" />
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px]">
        <div className="space-y-3">
          <div className="h-4 rounded bg-subtle" />
          <div className="h-4 w-5/6 rounded bg-subtle" />
        </div>
        <BookingCardShell />
      </div>
    </div>
  );
}
