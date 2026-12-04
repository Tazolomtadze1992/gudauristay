import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { services } from "@/lib/services";
import { getSitePhotos } from "@/lib/site-content";
import { SectionHeading } from "../section-heading";

export async function ServicesSection({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const photos = await getSitePhotos();
  const s = dict.services;

  return (
    <section id="services" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 sm:pt-28">
      <SectionHeading title={s.title} link={{ href: `/${lang}/services`, label: s.all }} />
      <div className="grid gap-6 md:grid-cols-3">
        {services.map((svc) => {
          const item = s.items[svc.key];
          return (
            <Link
              key={svc.slug}
              href={`/${lang}/services/${svc.slug}`}
              className="group overflow-hidden rounded-3xl border border-line bg-surface"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={photos[`service.${svc.key}`][0] ?? svc.images[0]}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-400 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-none"
                />
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{item.text}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
