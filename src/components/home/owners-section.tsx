import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Megaphone, MessageCircle, Sparkles, Wallet } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getSitePhotos } from "@/lib/site-content";

const icons = [Megaphone, MessageCircle, Sparkles, Wallet];

export async function OwnersSection({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const o = dict.owners;
  const photos = await getSitePhotos();
  return (
    <section id="owners" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6 sm:pt-28">
      <div className="grid overflow-hidden rounded-4xl bg-subtle lg:grid-cols-[1.15fr_1fr]">
        <div className="p-8 sm:p-12 lg:p-14">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent-ink">{o.eyebrow}</p>
          <h2 className="mt-3 text-[28px] font-semibold tracking-tight text-ink sm:text-[36px]">{o.title}</h2>
          <p className="mt-3 max-w-lg text-[17px] leading-relaxed text-muted">{o.text}</p>

          <div className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {o.points.map((p, i) => {
              const Icon = icons[i];
              return (
                <div key={p.title}>
                  <span className="grid size-10 place-items-center rounded-full bg-surface text-accent-ink">
                    <Icon className="size-[18px]" />
                  </span>
                  <h3 className="mt-3 font-semibold text-ink">{p.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted">{p.text}</p>
                </div>
              );
            })}
          </div>

          <Link
            href={`/${lang}/owners`}
            className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[15px] font-semibold text-white press hover:bg-accent-strong"
          >
            {o.cta}
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="relative min-h-72">
          <Image src={photos.owners[0]} alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}
