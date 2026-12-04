"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Check, ChevronRight, Copy, Mail, Phone, X } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { useContacts } from "../contacts";
import { BrandIcon, channelTint } from "../brand-icons";
import { Dialog } from "../ui/dialog";
import { IconSwap } from "../ui/icon-swap";

export type RequestSummary = {
  title: string;
  dates: string;
  guests: string;
  /** Omitted when no transfer was chosen. */
  transfer?: string;
  total: string;
};

type Channel = {
  key: string;
  label: string;
  href: string;
  icon: ReactNode;
  /** Icon tint: [foreground, soft background]. */
  tint: readonly [string, string];
  /** These apps can't take a prefilled message, so we copy it for the guest to paste. */
  paste?: boolean;
  hint?: string;
};

/** Clipboard API needs a secure context (not plain http on a LAN), so fall back to execCommand. */
function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => {});
    return;
  }
  const el = document.createElement("textarea");
  el.value = text;
  el.setAttribute("readonly", "");
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.select();
  document.execCommand("copy");
  el.remove();
}

export function RequestModal({
  open,
  onClose,
  t,
  ts,
  message,
  summary,
  heading,
  subject: subjectLine,
}: {
  open: boolean;
  onClose: () => void;
  t: Dictionary["stay"];
  ts: Dictionary["search"];
  message: string;
  /** Booking details card; omitted for general questions (e.g. "Ask us" on service pages). */
  summary?: RequestSummary;
  /** Overrides the booking title and intro. */
  heading?: { title: string; intro: string };
  /** Email subject; defaults to the booking subject. */
  subject?: string;
}) {
  const site = useContacts();
  const r = t.request;
  const [copied, setCopied] = useState<string | null>(null);
  const text = encodeURIComponent(message);
  const subject = encodeURIComponent(subjectLine ?? r.emailSubject.replace("{title}", summary?.title ?? ""));
  const title = heading?.title ?? r.title;

  const channels: Channel[] = [
    {
      key: "whatsapp",
      label: "WhatsApp",
      href: site.whatsapp && `${site.whatsapp}?text=${text}`,
      icon: <BrandIcon brand="whatsapp" className="size-[22px]" />,
      tint: channelTint.whatsapp,
      hint: r.whatsapp,
    },
    {
      key: "email",
      label: r.emailLabel,
      href: site.email && `mailto:${site.email}?subject=${subject}&body=${text}`,
      icon: <Mail className="size-5" />,
      tint: channelTint.email,
      hint: r.email,
    },
    {
      key: "telegram",
      label: "Telegram",
      href: site.telegram,
      icon: <BrandIcon brand="telegram" className="size-5" />,
      tint: channelTint.telegram,
      paste: true,
    },
    {
      key: "phone",
      label: r.call,
      href: site.phone ? site.phoneHref : "",
      icon: <Phone className="size-5" />,
      tint: channelTint.phone,
      hint: site.phone,
    },
    {
      key: "instagram",
      label: "Instagram",
      href: site.instagramDm,
      icon: <BrandIcon brand="instagram" className="size-5" />,
      tint: channelTint.instagram,
      paste: true,
    },
    {
      key: "facebook",
      label: "Facebook Messenger",
      href: site.messenger,
      icon: <BrandIcon brand="facebook" className="size-[22px]" />,
      tint: channelTint.facebook,
      paste: true,
    },
  ].filter((ch) => ch.href);

  function copy(key: string) {
    copyText(message);
    setCopied(key);
  }

  // "Copied" on the booking summary turns back into "Copy" after a moment, so it can be pressed
  // again. On a messenger row it stays, as a reminder to paste once the app opens.
  useEffect(() => {
    if (copied !== "summary") return;
    const id = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const rows: [string, string][] = summary
    ? [
        [ts.dates, summary.dates],
        [ts.guests, summary.guests],
        ...(summary.transfer ? [[t.transfer, summary.transfer] as [string, string]] : []),
      ]
    : [];

  return (
    <Dialog open={open} onClose={onClose} label={title} className="w-[440px]">
      <div className="overflow-y-auto overscroll-contain p-5 pt-3 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{heading?.intro ?? r.intro}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-1.5 grid size-11 shrink-0 place-items-center rounded-full press hover:bg-subtle"
            aria-label={t.close}
          >
            <X className="size-5" />
          </button>
        </div>

        {summary && (
        <div className="mt-5 rounded-2xl bg-subtle p-4 text-sm">
          <p className="font-semibold">{summary.title}</p>
          <dl className="mt-2.5 space-y-1.5">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-t border-line pt-2 font-semibold">
              <dt>{t.total}</dt>
              <dd>{summary.total}</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={() => copy("summary")}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-ink hover:text-ink"
          >
            <IconSwap on={copied === "summary"} off={<Copy className="size-3.5" />} onIcon={<Check className="size-3.5" />} />
            <span key={String(copied === "summary")} className={copied === "summary" ? "swap-in" : ""} aria-live="polite">
              {copied === "summary" ? r.copied : r.copy}
            </span>
          </button>
        </div>
        )}

        <ul className={`${summary ? "mt-4" : "mt-5"} space-y-2`}>
          {channels.map((c) => {
            const external = c.href.startsWith("http");
            const done = copied === c.key;
            return (
              <li key={c.key}>
                <a
                  href={c.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noreferrer" : undefined}
                  onClick={c.paste ? () => copy(c.key) : undefined}
                  className="group flex items-center gap-3.5 rounded-2xl border border-line p-3 transition-colors hover:border-line-strong hover:bg-subtle/50"
                >
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-full"
                    style={{ color: c.tint[0], backgroundColor: c.tint[1] }}
                  >
                    {c.icon}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold">{c.label}</span>
                    <span
                      key={String(done)}
                      className={`mt-0.5 flex items-start gap-1 text-xs ${done ? "swap-in text-accent-ink" : "text-muted"}`}
                    >
                      {done && <Check className="size-3.5 shrink-0" />}
                      <span className="leading-snug">{done ? r.copied : (c.hint ?? r.paste)}</span>
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </Dialog>
  );
}
