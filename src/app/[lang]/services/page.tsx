import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AskButton } from "@/components/services/ask-button";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { services } from "@/lib/services";
import { getSitePhotos } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const s = (await getDictionary(lang)).services;
  return pageMetadata(lang, "/services", {
    title: `${s.pageTitle} · Gudauri Stay`,
    description: s.metaDescription,
  });
}

export default async function ServicesPage({
  params,
}: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const s = dict.services;
  const photos = await getSitePhotos();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-[34px] font-semibold tracking-tight sm:text-[44px]">
        {s.pageTitle}
      </h1>

      <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((svc, i) => {
          const item = s.items[svc.key];
          return (
            <Link
              key={svc.slug}
              href={`/${lang}/services/${svc.slug}`}
              className="group block"
            >
              <div className="photo-edge relative aspect-[4/3] overflow-hidden rounded-3xl bg-subtle">
                <Image
                  src={photos[`service.${svc.key}`][0] ?? svc.images[0]}
                  alt=""
                  fill
                  priority={i < 2}
                  sizes="(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-400 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-none"
                />
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-ink">{item.title}</h2>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line transition-colors group-hover:border-line-strong group-hover:bg-subtle">
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
                {item.text}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="mt-12 flex justify-end">
        <AskButton
          label={s.askOther}
          message={s.askGeneral}
          subject={s.askSubject.replace("{service}", s.pageTitle)}
          heading={{ title: s.askTitle, intro: s.askIntro }}
          t={dict.stay}
          ts={dict.search}
        />
      </div>
    </div>
  );
}
