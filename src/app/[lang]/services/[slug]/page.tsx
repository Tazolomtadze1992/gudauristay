import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Price } from "@/components/currency";
import { AskButton } from "@/components/services/ask-button";
import { PhotoCarousel } from "@/components/services/photo-carousel";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getService, services } from "@/lib/services";
import { contactLinks } from "@/lib/site";
import { getContacts, getSitePhotos } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  const svc = getService(slug);
  if (!hasLocale(lang) || !svc) return {};
  const item = (await getDictionary(lang)).services.items[svc.key];
  return pageMetadata(lang, `/services/${slug}`, {
    title: `${item.title} · Gudauri Stay`,
    description: item.lead,
    images: (await getSitePhotos())[`service.${svc.key}`] ?? svc.images,
  });
}

export default function ServicePage({
  params,
}: PageProps<"/[lang]/services/[slug]">) {
  return (
    <Suspense fallback={<ServiceSkeleton />}>
      <Service params={params} />
    </Suspense>
  );
}

function ServiceSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8">
      <div className="h-5 w-20 rounded bg-subtle" />
      <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="aspect-[4/3] rounded-3xl bg-subtle lg:aspect-[5/6]" />
        <div className="space-y-4 lg:pt-4">
          <div className="h-11 w-2/3 rounded-xl bg-subtle" />
          <div className="h-20 rounded-xl bg-subtle" />
        </div>
      </div>
    </div>
  );
}

async function Service({
  params,
}: {
  params: PageProps<"/[lang]/services/[slug]">["params"];
}) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const svc = getService(slug);
  if (!svc) notFound();
  const dict = await getDictionary(lang);
  const s = dict.services;
  const item = s.items[svc.key];
  const site = contactLinks(await getContacts());
  const photos = await getSitePhotos();
  const images = photos[`service.${svc.key}`];

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8">
        <Link
          href={`/${lang}/services`}
          className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
        >
          <ChevronLeft className="size-4" />
          {s.pageTitle}
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <PhotoCarousel
            images={images.length ? images : svc.images}
            title={item.title}
            t={{ prev: s.prev, next: s.next, photo: dict.stay.photo }}
          />

          <div className="lg:pt-4">
            <h1 className="text-[34px] font-semibold leading-tight tracking-tight sm:text-[44px]">
              {item.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-ink">{item.lead}</p>
            {item.body.map((p) => (
              <p
                key={p}
                className="mt-5 text-[15px] leading-relaxed text-muted"
              >
                {p}
              </p>
            ))}

            {svc.key === "transfer" && (
              <dl className="mt-8 grid grid-cols-2 divide-x divide-line rounded-2xl border border-line">
                {(
                  [
                    [s.oneWay, site.transferUsd.oneWay],
                    [s.roundTrip, site.transferUsd.roundTrip],
                  ] as const
                ).map(([label, usd]) => (
                  <div key={label} className="px-5 py-4">
                    <dt className="text-sm text-muted">{label}</dt>
                    <dd className="mt-1">
                      <Price usd={usd} className="text-xl font-bold text-ink" />
                      <span className="ml-1.5 text-sm text-muted">
                        {s.perCar}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        <section className="mt-16 border-t border-line pt-12 sm:mt-20">
          <h2 className="text-[28px] font-semibold tracking-tight sm:text-[34px]">
            {item.listTitle}
          </h2>
          <div className="mt-8 grid max-w-5xl gap-x-16 gap-y-8 sm:grid-cols-2">
            {item.list.map((li) => (
              <div key={li.title}>
                <h3 className="font-semibold text-ink">{li.title}</h3>
                <p className="mt-1.5 max-w-md text-[15px] leading-relaxed text-muted">
                  {li.text}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-20 bg-subtle">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-[28px] font-semibold tracking-tight sm:text-[34px]">
              {s.moreTitle}
            </h2>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
              {s.moreText}
            </p>
          </div>
          <AskButton
            label={s.askUs}
            message={s.askMessage.replace("{service}", item.title)}
            subject={s.askSubject.replace("{service}", item.title)}
            heading={{ title: s.askTitle, intro: s.askIntro }}
            t={dict.stay}
            ts={dict.search}
          />
        </div>
      </section>
    </>
  );
}
