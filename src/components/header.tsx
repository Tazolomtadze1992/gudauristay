"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronDown, Menu, X } from "lucide-react";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { currencies, currencySymbol } from "@/lib/currency";
import { useCurrency } from "./currency";
import { Logo } from "./logo";
import { navLinks } from "@/lib/nav";

type Props = { lang: Locale; nav: Dictionary["nav"]; t: Dictionary["header"] };

export function Header({ lang, nav, t }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = navLinks(lang, nav);

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <Popover.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <Popover.Anchor asChild>
          <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 rounded-full border border-transparent bg-surface/90 pl-3 pr-2 shadow-float backdrop-blur-md sm:pl-6">
            <Logo href={`/${lang}`} />

            <nav className="hidden items-center gap-0.5 xl:flex">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] text-ink/80 transition-colors hover:bg-subtle hover:text-ink"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
              <CurrencyMenu t={t} />
              <LanguageMenu lang={lang} label={t.language} />
              <Popover.Trigger asChild>
                <button
                  type="button"
                  className="hit-area grid size-10 [--hit:-2px] place-items-center rounded-full border border-line text-ink press hover:bg-subtle xl:hidden"
                  aria-label={mobileOpen ? nav.close : nav.menu}
                >
                  {mobileOpen ? <X className="size-[18px]" /> : <Menu className="size-[18px]" />}
                </button>
              </Popover.Trigger>
            </div>
          </div>
        </Popover.Anchor>

        <Popover.Portal>
          <Popover.Content
            side="bottom"
            sideOffset={8}
            avoidCollisions={false}
            className="popover z-40 w-[var(--radix-popover-trigger-width)] rounded-3xl border border-transparent bg-surface p-2 shadow-pop outline-none xl:hidden"
          >
            <nav>
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-2xl px-4 py-3 text-[15px] text-ink outline-none transition-colors hover:bg-subtle focus-visible:bg-subtle"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </header>
  );
}

/** Header menu (currency, language): arrow keys move through it, typing jumps, Escape closes. */
function Dropdown({
  label,
  button,
  children,
  width = "w-56",
}: {
  label: string;
  button: React.ReactNode;
  children: React.ReactNode;
  width?: string;
}) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={label}
          className="hit-area group flex h-10 [--hit:-2px] items-center gap-1 rounded-full border border-line px-2.5 text-sm sm:px-3 font-medium text-ink press hover:bg-subtle"
        >
          {button}
          <ChevronDown className="size-3.5 text-muted transition-transform duration-200 ease-in-out group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={10}
          className={`popover z-50 ${width} max-w-[calc(100vw-2rem)] rounded-2xl border border-transparent bg-surface p-1 shadow-pop outline-none`}
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const menuItem =
  "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm outline-none transition-colors data-[highlighted]:bg-subtle";

function CurrencyMenu({ t }: { t: Dictionary["header"] }) {
  const { currency, setCurrency } = useCurrency();

  return (
    <Dropdown label={t.currency} button={<span>{currencySymbol[currency]}<span className="ml-1 hidden sm:inline">{currency}</span></span>} width="w-44">
      {currencies.map((c) => (
        <DropdownMenu.Item key={c} onSelect={() => setCurrency(c)} className={menuItem}>
          <span>
            <span className="inline-block w-5 text-muted">{currencySymbol[c]}</span>
            {c}
          </span>
          {c === currency && <Check className="size-4 text-accent-ink" />}
        </DropdownMenu.Item>
      ))}
    </Dropdown>
  );
}

function LanguageMenu({ lang, label }: { lang: Locale; label: string }) {
  const pathname = usePathname();
  const rest = pathname.replace(/^\/(en|ka|ru)(?=\/|$)/, "");

  return (
    <Dropdown label={label} button={<span>{localeLabels[lang].short}</span>} width="w-44">
      {locales.map((code) => (
        <DropdownMenu.Item key={code} asChild className={menuItem}>
          <Link
            href={`/${code}${rest}`}
            onClick={() => {
              document.cookie = `NEXT_LOCALE=${code}; path=/; max-age=31536000; samesite=lax`;
            }}
          >
            {localeLabels[code].name}
            {code === lang && <Check className="size-4 text-accent-ink" />}
          </Link>
        </DropdownMenu.Item>
      ))}
    </Dropdown>
  );
}
