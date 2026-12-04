import { notFound } from "next/navigation";
import { ArrowRight, Check, CircleCheck } from "lucide-react";
import { OwnerForm } from "@/components/owners/owner-form";
import { hasLocale, plural } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { contactLinks } from "@/lib/site";
import { getContacts } from "@/lib/site-content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/owners">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const o = (await getDictionary(lang)).ownersPage;
  return pageMetadata(lang, "/owners", {
    title: `${o.metaTitle} · Gudauri Stay`,
    description: o.metaDescription,
  });
}

/** Booking sites shown as coloured wordmarks (placeholder: confirm which ones the apartments are listed on). */
const platforms = [
  { name: "Booking.com", className: "text-[#003580] font-bold tracking-tight" },
  { name: "airbnb", className: "text-[#FF385C] font-bold tracking-tight" },
  { name: "Expedia", className: "text-[#191E3B] font-semibold" },
  { name: "Vrbo", className: "text-[#245ABC] font-extrabold italic" },
];

/** Bar heights (%) for the pricing card: quiet weeks low, New Year and February high. */
const bars = [42, 55, 68, 96, 74, 52, 60, 78, 100, 88, 64, 50, 58];

const payouts = [
  { platform: "Booking.com", nights: 3 },
  { platform: "Airbnb", nights: 2 },
  { platform: "Expedia", nights: 4 },
];

export default async function OwnersPage({
  params,
}: PageProps<"/[lang]/owners">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const o = dict.ownersPage;
  const site = contactLinks(await getContacts());

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <h1 className="max-w-3xl text-[34px] font-semibold leading-[1.1] tracking-tight sm:text-[48px]">
          {o.title}
        </h1>
        <a
          href="#talk"
          className="group inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-accent pl-6 pr-2 text-[15px] font-semibold text-white press hover:bg-accent-strong"
        >
          {o.getInTouch}
          <span className="grid size-8 place-items-center rounded-full bg-white text-accent-ink">
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </a>
      </div>

      <div className="mt-10 overflow-hidden rounded-3xl border border-line bg-surface sm:mt-12">
        {/* Row 1: platforms · pricing · cleaning */}
        <div className="grid divide-y divide-line lg:grid-cols-[1.35fr_1fr_1fr] lg:divide-x lg:divide-y-0">
          <div className="flex flex-col items-center px-6 py-10 text-center sm:px-10">
            <div className="grid grid-cols-2 gap-x-12 gap-y-5 text-[26px] leading-none">
              {platforms.map((p) => (
                <span key={p.name} className={p.className}>
                  {p.name}
                </span>
              ))}
            </div>
            <p className="mt-9 max-w-md text-xl font-medium leading-snug text-ink sm:text-[22px]">
              {o.platformsTitle}
            </p>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
              {o.platformsText}
            </p>
          </div>

          <div className="flex flex-col px-6 py-10 sm:px-8">
            <h2 className="text-[22px] font-semibold tracking-tight">
              {o.pricingTitle}
            </h2>
            <div className="mt-8 flex h-32 items-end gap-1.5" aria-hidden>
              {bars.map((h, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-t-[3px] bg-accent"
                  style={{ height: `${h}%`, opacity: 0.55 + h / 230 }}
                />
              ))}
            </div>
            <p className="mt-auto pt-8 text-[15px] leading-relaxed text-muted">
              {o.pricingText}
            </p>
          </div>

          <div className="flex flex-col px-6 py-10 sm:px-8">
            <h2 className="text-[22px] font-semibold tracking-tight">
              {o.cleaningTitle}
            </h2>
            <ul className="mt-7 space-y-3.5">
              {o.cleaningChecks.map((c) => (
                <li
                  key={c}
                  className="flex items-start gap-3 text-[15px] text-ink"
                >
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent text-white">
                    <Check className="size-3 [--icon-stroke:2px]" />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <p className="mt-auto pt-8 text-[15px] leading-relaxed text-muted">
              {o.cleaningText}
            </p>
          </div>
        </div>

        {/* Row 2: payouts · guests. Same columns as row 1 (guests spans the last two), so the
            dividers line up. */}
        <div className="grid divide-y divide-line border-t border-line lg:grid-cols-[1.35fr_1fr_1fr] lg:divide-x lg:divide-y-0">
          <div className="flex flex-col px-6 py-10 sm:px-8">
            <h2 className="text-[22px] font-semibold tracking-tight">
              {o.paidTitle}
            </h2>
            <div className="mx-auto mt-7 w-full max-w-xs" aria-hidden>
              <ul className="space-y-2">
                {payouts.map((p) => (
                  <li
                    key={p.platform}
                    className="flex items-center justify-between rounded-xl bg-subtle px-4 py-2.5 text-sm"
                  >
                    <span className="font-semibold text-ink">{p.platform}</span>
                    <span className="flex items-center gap-2 text-muted">
                      {plural(p.nights, o.nights, lang).replace(
                        "{n}",
                        String(p.nights),
                      )}
                      <CircleCheck className="size-4 text-accent-ink" />
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mx-auto h-6 w-px bg-line" />
              <div className="flex flex-col items-center text-center">
                <span className="grid size-11 place-items-center rounded-full bg-accent text-lg font-semibold text-white">
                  ₾
                </span>
                <span className="mt-2.5 flex items-center gap-1.5 text-sm font-semibold text-accent-ink">
                  {o.received}
                  <CircleCheck className="size-4" />
                </span>
                <span className="mt-0.5 text-xs text-muted">
                  {o.yourAccount} •••• 4821
                </span>
              </div>
            </div>
            <p className="mt-auto pt-8 text-[15px] leading-relaxed text-muted">
              {o.paidText}
            </p>
          </div>

          <div className="grid items-center gap-8 px-6 py-10 sm:px-8 md:grid-cols-[1fr_1fr] lg:col-span-2">
            <div className="md:order-2">
              <h2 className="text-[22px] font-semibold tracking-tight">
                {o.guestsTitle}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                {o.guestsText}
              </p>
            </div>
            <div className="flex flex-col text-sm md:order-1" aria-hidden>
              <span className="self-center text-xs text-muted">
                {o.chatToday}
              </span>
              <span className="mt-3 max-w-[85%] self-start rounded-2xl rounded-bl-md bg-subtle px-4 py-2.5 text-ink">
                {o.chatQuestion}
              </span>
              <span className="mt-1.5 text-xs text-muted">{o.chatRead}</span>
              <span className="mt-3 max-w-[85%] self-end rounded-2xl rounded-br-md bg-accent px-4 py-2.5 leading-snug text-white">
                {o.chatAnswer}
              </span>
              <span className="mt-3 flex gap-1 self-end rounded-full bg-accent-soft px-3 py-2.5">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="size-1.5 rounded-full bg-accent motion-safe:animate-bounce"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>

      <section
        id="talk"
        className="grid scroll-mt-28 gap-10 pt-24 sm:pt-28 lg:grid-cols-[1fr_1.3fr] lg:gap-16"
      >
        <div>
          <h2 className="text-[34px] font-semibold leading-[1.1] tracking-tight sm:text-[44px]">
            {o.talkTitle}
          </h2>
          <p className="mt-8 text-[15px] text-muted">{o.callUs}</p>
          {site.phone && (
            <a
              href={site.phoneHref}
              className="mt-1 block text-2xl font-semibold text-ink hover:text-accent-ink"
            >
              {site.phone}
            </a>
          )}
          <p className="mt-1.5 text-[15px] text-muted">{o.hours}</p>
        </div>
        <OwnerForm t={o.form} />
      </section>
    </div>
  );
}
