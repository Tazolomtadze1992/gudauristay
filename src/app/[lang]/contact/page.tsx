import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { BrandIcon, channelTint } from "@/components/brand-icons";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { contactLinks, site } from "@/lib/site";
import { getContacts } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = (await getDictionary(lang)).contactPage;
  return pageMetadata(lang, "/contact", {
    title: `${c.metaTitle} · Gudauri Stay`,
    description: c.metaDescription,
  });
}

type Channel = {
  label: string;
  value: string;
  href: string;
  icon: ReactNode;
  /** Icon tint: [foreground, soft background]. */
  tint: readonly [string, string];
  badge?: string;
};

export default async function ContactPage({
  params,
}: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const c = dict.contactPage;
  const k = contactLinks(await getContacts());

  const channels: Channel[] = [
    {
      label: "WhatsApp",
      value: k.phone,
      href: k.whatsapp,
      icon: <BrandIcon brand="whatsapp" className="size-6" />,
      tint: channelTint.whatsapp,
      badge: c.fastest,
    },
    {
      label: "Telegram",
      value: `@${k.telegramHandle}`,
      href: k.telegram,
      icon: <BrandIcon brand="telegram" className="size-[22px]" />,
      tint: channelTint.telegram,
    },
    {
      label: c.call,
      value: k.phone,
      href: k.phone ? k.phoneHref : "",
      icon: <Phone className="size-[22px]" />,
      tint: channelTint.phone,
    },
    {
      label: c.email,
      value: k.email,
      href: k.email ? `mailto:${k.email}` : "",
      icon: <Mail className="size-[22px]" />,
      tint: channelTint.email,
    },
    {
      label: "Instagram",
      value: `@${k.instagramHandle}`,
      href: k.instagramDm,
      icon: <BrandIcon brand="instagram" className="size-[22px]" />,
      tint: channelTint.instagram,
    },
    {
      label: "Facebook Messenger",
      value: site.name,
      href: k.messenger,
      icon: <BrandIcon brand="facebook" className="size-6" />,
      tint: channelTint.facebook,
    },
  ].filter((ch) => ch.href);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-[34px] font-semibold tracking-tight sm:text-[48px]">
        {c.title}
      </h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
        {c.intro}
      </p>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {channels.map((ch) => {
          const external = ch.href.startsWith("http");
          return (
            <li key={ch.label}>
              <a
                href={ch.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                className="group flex h-full items-center gap-4 rounded-3xl border border-line bg-surface p-5 transition-colors hover:border-line-strong hover:bg-subtle/40 sm:p-6"
              >
                <span
                  className="grid size-14 shrink-0 place-items-center rounded-full"
                  style={{ color: ch.tint[0], backgroundColor: ch.tint[1] }}
                >
                  {ch.icon}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-lg font-semibold text-ink">
                      {ch.label}
                    </span>
                    {ch.badge && (
                      <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-ink">
                        {ch.badge}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 truncate text-[15px] text-muted">
                    {ch.value}
                  </span>
                </span>
                <ArrowUpRight className="size-5 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
              </a>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 text-[15px] text-muted">{c.hours}</p>

      <div className="mt-14 grid gap-4 md:grid-cols-2">
        <div className="flex items-start gap-4 rounded-3xl bg-subtle p-6 sm:p-7">
          <MapPin className="mt-0.5 size-5 shrink-0 text-accent-ink" />
          <div>
            <h2 className="font-semibold text-ink">{c.whereTitle}</h2>
            <p className="mt-1 text-[15px] text-muted">{dict.footer.address}</p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Gudauri%2C%20Georgia"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-[15px] font-medium text-accent-ink underline-offset-4 hover:underline"
            >
              {c.openMap}
            </a>
          </div>
        </div>
        <Link
          href={`/${lang}/owners#talk`}
          className="group flex items-center justify-between gap-4 rounded-3xl bg-accent p-6 text-white transition-colors hover:bg-accent-strong sm:p-7"
        >
          <span>
            <span className="block text-white">{c.ownersText}</span>
            <span className="mt-1 block text-lg font-semibold">
              {c.ownersLink}
            </span>
          </span>
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-accent-ink">
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>
    </div>
  );
}
