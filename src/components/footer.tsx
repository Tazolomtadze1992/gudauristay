import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { contactLinks, site } from "@/lib/site";
import { getContacts } from "@/lib/site-content";
import { navLinks } from "@/lib/nav";
import { BrandIcon, type Brand } from "./brand-icons";
import { Logo } from "./logo";

export async function Footer({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const f = dict.footer;
  const c = contactLinks(await getContacts());
  const social = [
    { brand: "instagram", label: "Instagram", href: c.instagram },
    { brand: "facebook", label: "Facebook", href: c.facebook },
    { brand: "telegram", label: "Telegram", href: c.telegram },
    { brand: "whatsapp", label: "WhatsApp", href: c.whatsapp },
  ] satisfies { brand: Brand; label: string; href: string }[];

  return (
    <footer className="on-inverse mt-28 bg-inverse text-white/80">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
        <div id="about">
          <Logo href={`/${lang}`} light />
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-white/70">{f.about}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">{f.explore}</h3>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            {navLinks(lang, dict.nav).map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div id="contact">
          <h3 className="text-sm font-semibold text-white">{f.contact}</h3>
          <ul className="mt-4 space-y-3 text-[15px]">
            {c.phone && (
              <li>
                <a href={c.phoneHref} className="flex items-center gap-2.5 transition-colors hover:text-white">
                  <Phone className="size-4 text-white/50" /> {c.phone}
                </a>
              </li>
            )}
            {c.email && (
              <li>
                <a href={`mailto:${c.email}`} className="flex items-center gap-2.5 transition-colors hover:text-white">
                  <Mail className="size-4 text-white/50" /> {c.email}
                </a>
              </li>
            )}
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-white/50" /> {f.address}
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">{f.follow}</h3>
          <div className="mt-4 flex gap-2.5">
            {social.filter((s) => s.href).map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <BrandIcon brand={s.brand} className="size-[18px]" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-6 text-sm text-white/50 sm:px-6">
          © {2026} {site.name}. {f.rights}
        </p>
      </div>
    </footer>
  );
}
