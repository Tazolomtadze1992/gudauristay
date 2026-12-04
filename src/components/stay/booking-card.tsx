"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { useSearchParams } from "next/navigation";
import { Car, ChevronDown, X } from "lucide-react";
import { plural, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { useContacts } from "../contacts";
import {
  fmtDate,
  GuestCounters,
  nightsBetween,
  nightsOf,
  parseDate,
  pickingFor,
  RangeCalendar,
  type DateRange,
} from "../booking-fields";
import { Price, useMoney } from "../currency";
import { Dialog } from "../ui/dialog";
import { Expand } from "../ui/expand";
import { RequestModal } from "./request-modal";

type Transfer = "none" | "oneWay" | "roundTrip";

export type BookingListing = {
  title: string;
  priceUsd: number;
  guests: number;
};

/** From the owner's calendar: nights already taken, and nights with their own price. */
export type BookingAvailability = {
  unavailable: string[];
  prices: Record<string, number>;
};

type Props = {
  lang: Locale;
  listing: BookingListing;
  availability?: BookingAvailability;
  dict: Pick<Dictionary, "stay" | "search" | "stays">;
};

const NO_AVAILABILITY: BookingAvailability = { unavailable: [], prices: {} };

export function BookingCard({ lang, listing, dict, availability = NO_AVAILABILITY }: Props) {
  const { stay: t, search: ts, stays: tl } = dict;
  const params = useSearchParams();
  const money = useMoney();
  const format = money.formatUsd;
  const ref = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<"dates" | "guests" | "request" | null>(null);
  const [range, setRange] = useState<DateRange | undefined>(() => {
    const from = parseDate(params.get("checkin") ?? undefined);
    const to = parseDate(params.get("checkout") ?? undefined);
    // Dates carried over from the search are dropped if any of those nights is already taken.
    if (!from || nightsOf({ from, to }).some((n) => availability.unavailable.includes(n))) return undefined;
    return { from, to };
  });
  const cap = (n: number) => Math.min(Math.max(n, 0), listing.guests);
  const [adults, setAdults] = useState(() => cap(Number(params.get("adults")) || 0));
  const [children, setChildren] = useState(() => cap(Number(params.get("children")) || 0));
  const [transfer, setTransfer] = useState<Transfer>("none");
  const close = useCallback(() => setPanel(null), []);

  const nights = nightsBetween(range);
  const guests = adults + children;
  const site = useContacts();
  const transferUsd = transfer === "none" ? 0 : site.transferUsd[transfer];
  // Each night is priced on its own (the owner can set special prices), rounded in the visitor's
  // currency, and the total is their sum.
  const nightPrices = nightsOf(range).map((n) => availability.prices[n] ?? listing.priceUsd);
  const staySum = nightPrices.reduce((sum, usd) => sum + money.amount(usd), 0);
  const transferSum = money.amount(transferUsd);
  const total = staySum + transferSum;

  // While the breakdown (or its transfer line) shrinks away, it keeps showing the last real values
  // instead of "× 0 nights" and "+₾0".
  const [lastNights, setLastNights] = useState(nights);
  if (nights > 0 && nights !== lastNights) setLastNights(nights);
  const [lastStay, setLastStay] = useState({ sum: staySum, uniform: listing.priceUsd as number | null });
  const uniform = nightPrices.every((p) => p === nightPrices[0]) ? (nightPrices[0] ?? listing.priceUsd) : null;
  if (nights > 0 && (staySum !== lastStay.sum || uniform !== lastStay.uniform)) setLastStay({ sum: staySum, uniform });
  const [lastTransfer, setLastTransfer] = useState<Exclude<Transfer, "none">>("oneWay");
  if (transfer !== "none" && transfer !== lastTransfer) setLastTransfer(transfer);
  const lineNights = nights || lastNights;
  const lineTransfer = transfer === "none" ? lastTransfer : transfer;
  const lineStay = nights ? staySum : lastStay.sum;
  const lineUniform = nights ? uniform : lastStay.uniform;
  const lineTransferSum = money.amount(site.transferUsd[lineTransfer]);
  const transferLabels: Record<Transfer, string> = {
    none: t.transferNone,
    oneWay: t.transferOneWay,
    roundTrip: t.transferRound,
  };
  const guestsText = guests ? `${guests} ${plural(guests, tl.guests, lang)}` : ts.addGuests;

  const ready = nights > 0 && guests > 0;
  const datesText = ready ? `${fmtDate(range!.from!, lang)} – ${fmtDate(range!.to!, lang)}` : "";
  const nightsText = `${nights} ${plural(nights, ts.nights, lang)}`;
  const message = ready
    ? t.requestMessage
        .replace("{title}", listing.title)
        .replace("{checkIn}", fmtDate(range!.from!, lang))
        .replace("{checkOut}", fmtDate(range!.to!, lang))
        .replace("{nights}", nightsText)
        .replace("{guests}", guestsText)
        .replace("{transfer}", transferLabels[transfer])
        .replace("{total}", money.format(total))
        .replace("{url}", typeof window === "undefined" ? "" : window.location.href.split("?")[0])
    : "";

  function primary() {
    if (!nights) return setPanel("dates");
    if (!guests) return setPanel("guests");
    setPanel("request");
  }

  return (
    <div className="rounded-3xl border border-transparent bg-surface p-5 shadow-float sm:p-6">
      <div>
        {nights ? (
          <p className="text-muted">
            <Price usd={listing.priceUsd} className="text-2xl font-bold text-ink" /> {tl.perNight}
          </p>
        ) : (
          <>
            <h2 className="text-lg font-semibold">{t.addDatesForPrices}</h2>
            <p className="mt-0.5 text-sm text-muted">
              {lang === "ka" ? (
                <>
                  <Price usd={listing.priceUsd} className="font-semibold text-ink" />-{t.from} / {tl.perNight}
                </>
              ) : (
                <>
                  {t.from} <Price usd={listing.priceUsd} className="font-semibold text-ink" /> {tl.perNight}
                </>
              )}
            </p>
          </>
        )}

        <Popover.Root open={panel === "guests"} onOpenChange={(o) => !o && close()}>
          <Popover.Anchor asChild>
            <div ref={ref} className="mt-4 overflow-hidden rounded-2xl border border-line-strong">
              <div className="grid grid-cols-2 divide-x divide-line">
                <FieldButton
                  label={ts.checkIn}
                  value={range?.from ? fmtDate(range.from, lang) : ts.addDate}
                  filled={!!range?.from}
                  onClick={() => setPanel(panel === "dates" ? null : "dates")}
                  active={panel === "dates" && pickingFor(range) === "checkIn"}
                />
                <FieldButton
                  label={ts.checkOut}
                  value={range?.to ? fmtDate(range.to, lang) : ts.addDate}
                  filled={!!range?.to}
                  onClick={() => setPanel(panel === "dates" ? null : "dates")}
                  active={panel === "dates" && pickingFor(range) === "checkOut"}
                />
              </div>
              <div className="border-t border-line">
                <FieldButton
                  label={ts.guests}
                  value={guestsText}
                  filled={guests > 0}
                  onClick={() => setPanel(panel === "guests" ? null : "guests")}
                  active={panel === "guests"}
                  chevron
                />
              </div>
            </div>
          </Popover.Anchor>

          <Popover.Portal>
            <Popover.Content
              side="bottom"
              align="start"
              sideOffset={8}
              avoidCollisions={false}
              // The field buttons above toggle the panel themselves; a press on them isn't "outside".
              onInteractOutside={(e) => ref.current?.contains(e.target as Node) && e.preventDefault()}
              className="popover z-30 w-[var(--radix-popover-trigger-width)] rounded-3xl border border-transparent bg-surface p-5 shadow-pop outline-none"
            >
              <GuestCounters
                t={ts}
                adults={adults}
                childCount={children}
                onAdults={setAdults}
                onChildren={setChildren}
                max={listing.guests}
              />
              <p className="mt-4 text-xs text-muted">{t.maxGuests.replace("{n}", String(listing.guests))}</p>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        <fieldset className="mt-5">
          <legend className="flex items-center gap-2 text-sm font-semibold">
            <Car className="size-4 text-accent-ink" />
            {t.transfer}
          </legend>
          <p className="mt-0.5 text-xs text-muted">{t.transferHint}</p>
          <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-2xl bg-subtle p-1">
            {(Object.keys(transferLabels) as Transfer[]).map((key) => (
              <label
                key={key}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl px-1.5 py-2 text-center text-xs transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                  transfer === key ? "bg-surface font-semibold text-ink shadow-raise" : "text-muted hover:text-ink"
                }`}
              >
                <input
                  type="radio"
                  name="transfer"
                  value={key}
                  checked={transfer === key}
                  onChange={() => setTransfer(key)}
                  className="sr-only"
                />
                {transferLabels[key]}
                {key !== "none" && <span className="mt-0.5 font-normal text-muted">+{format(site.transferUsd[key])}</span>}
              </label>
            ))}
          </div>
        </fieldset>

        {/* The price breakdown grows open once dates are picked, and the transfer line within it. */}
        <Expand open={nights > 0}>
          <dl className="pt-5 text-[15px]">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">
                {lineUniform !== null && <>{format(lineUniform)} × </>}
                {lineNights} {plural(lineNights, ts.nights, lang)}
              </dt>
              <dd>{money.format(lineStay)}</dd>
            </div>
            <Expand open={transferUsd > 0}>
              <div className="flex justify-between gap-4 pt-2.5">
                <dt className="text-muted">
                  {t.transfer} ({transferLabels[lineTransfer].toLowerCase()})
                </dt>
                <dd>{money.format(lineTransferSum)}</dd>
              </div>
            </Expand>
            <div className="mt-2.5 flex justify-between gap-4 border-t border-line pt-3 font-semibold">
              <dt>{t.total}</dt>
              <dd>{money.format(lineStay + transferSum)}</dd>
            </div>
          </dl>
        </Expand>

        <button
          type="button"
          onClick={primary}
          className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-accent text-[15px] font-semibold text-white press hover:bg-accent-strong"
        >
          {ready ? t.requestToBook : t.checkAvailability}
        </button>
        <p className="mt-3 text-center text-xs leading-relaxed text-muted">{t.noCharge}</p>
      </div>

      <Dialog open={panel === "dates"} onClose={close} label={ts.dates}>
        <div className="overflow-y-auto overscroll-contain px-4 pb-5 pt-2 sm:p-6">
          <div className="mb-2 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">{ts.dates}</h2>
            <button type="button" onClick={close} className="-mr-2 grid size-11 place-items-center rounded-full press hover:bg-subtle" aria-label={t.close}>
              <X className="size-5" />
            </button>
          </div>
          <RangeCalendar
            lang={lang}
            t={ts}
            range={range}
            onChange={setRange}
            onDone={close}
            unavailable={availability.unavailable}
            showSummary
          />
        </div>
      </Dialog>

      <RequestModal
        open={panel === "request"}
        onClose={close}
        t={t}
        ts={ts}
        message={message}
        summary={{
          title: listing.title,
          dates: `${datesText} · ${nightsText}`,
          guests: guestsText,
          transfer: transfer === "none" ? undefined : `${transferLabels[transfer]} · ${money.format(transferSum)}`,
          total: money.format(total),
        }}
      />
    </div>
  );
}

function FieldButton({
  label,
  value,
  filled,
  onClick,
  active,
  chevron,
}: {
  label: string;
  value: string;
  filled: boolean;
  onClick: () => void;
  active: boolean;
  chevron?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={active}
      className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-subtle/60 ${active ? "bg-subtle/60" : ""}`}
    >
      <span className="flex min-w-0 flex-col">
        <span className="text-[11px] font-bold uppercase tracking-wide text-ink">{label}</span>
        <span className={`truncate text-[15px] ${filled ? "text-ink" : "text-muted"}`}>{value}</span>
      </span>
      {chevron && <ChevronDown className={`size-4 shrink-0 text-muted transition-transform duration-200 ease-in-out ${active ? "rotate-180" : ""}`} />}
    </button>
  );
}

/** Phones: a bar pinned to the bottom with the price, hidden once the booking card is on screen. */
export function MobileBookBar({ priceUsd, label, perNight, from, lang }: { priceUsd: number; label: string; perNight: string; from: string; lang: Locale }) {
  const [show, setShow] = useState(true);
  useEffect(() => {
    const card = document.getElementById("book");
    if (!card) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top > 0));
    io.observe(card);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur transition-[translate,opacity] duration-300 ease-out lg:hidden ${show ? "translate-y-0" : "pointer-events-none translate-y-full motion-reduce:translate-y-0 motion-reduce:opacity-0"}`}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <p className="text-sm text-muted">
          {lang === "ka" ? null : `${from} `}
          <Price usd={priceUsd} className="text-lg font-bold text-ink" />
          {lang === "ka" ? `-${from}` : ""} {perNight}
        </p>
        <a href="#book" className="flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white press hover:bg-accent-strong">
          {label}
        </a>
      </div>
    </div>
  );
}
