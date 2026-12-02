"use client";

import { useMemo, useState, useTransition } from "react";
import { addDays, addMonths, eachDayOfInterval, endOfMonth, format, getISODay, parseISO, startOfMonth } from "date-fns";
import { ka } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Lock, LockOpen, X } from "lucide-react";
import type { Stay } from "@/lib/ical";
import { updateNights } from "../actions";
import { fill, siteNames, t } from "../strings";

type Source = keyof typeof siteNames;

const iso = (d: Date) => format(d, "yyyy-MM-dd");

/** Airbnb's and Booking.com's own brand colours, softened, so the owner recognises them at a glance. */
const sourceStyle: Record<Source, string> = {
  airbnb: "bg-[#ffe8ec] text-[#b4183b]",
  booking: "bg-[#e3ebf8] text-[#003580]",
};

export function CalendarEditor({
  listingId,
  basePrice,
  today,
  blocked,
  prices,
  elsewhere,
}: {
  listingId: string;
  basePrice: number;
  /** Today in Gudauri, "2026-12-02". */
  today: string;
  blocked: string[];
  prices: Record<string, number>;
  elsewhere: { source: Source; stays: Stay[] }[];
}) {
  const [month, setMonth] = useState(() => startOfMonth(parseISO(today)));
  const [from, setFrom] = useState<string>();
  const [to, setTo] = useState<string>();
  const [price, setPrice] = useState("");
  const [notice, setNotice] = useState<{ ok: boolean; text: string }>();
  const [pending, startTransition] = useTransition();

  const blockedSet = useMemo(() => new Set(blocked), [blocked]);
  const bookedBy = useMemo(() => {
    const map = new Map<string, Source>();
    for (const { source, stays } of elsewhere) {
      for (const { start, end } of stays) {
        for (let d = parseISO(start), i = 0; iso(d) < end && i < 400; d = addDays(d, 1), i++) {
          if (!map.has(iso(d))) map.set(iso(d), source);
        }
      }
    }
    return map;
  }, [elsewhere]);

  const selected = useMemo(() => {
    if (!from) return [];
    const end = to ?? from;
    return eachDayOfInterval({ start: parseISO(from), end: parseISO(end) }).map(iso);
  }, [from, to]);
  const selectedSet = new Set(selected);
  const own = selected.filter((d) => !bookedBy.has(d));
  const allBlocked = own.length > 0 && own.every((d) => blockedSet.has(d));
  const externalSources = [...new Set(selected.map((d) => bookedBy.get(d)).filter(Boolean))] as Source[];

  const first = startOfMonth(parseISO(today));
  const last = addMonths(first, 17);
  const days = eachDayOfInterval({ start: month, end: endOfMonth(month) });
  const leading = getISODay(month) - 1; // Monday-first grid

  function pick(day: string) {
    setNotice(undefined);
    if (!from || to) {
      setFrom(day);
      setTo(undefined);
    } else if (day < from) {
      setFrom(day);
    } else {
      setTo(day);
    }
  }

  function clear() {
    setFrom(undefined);
    setTo(undefined);
    setPrice("");
  }

  function save(change: { blocked: boolean } | { price: number | null }) {
    startTransition(async () => {
      const result = await updateNights(listingId, selected, change);
      if (result.ok) {
        clear();
        setNotice({ ok: true, text: t.calendar.saved });
      } else {
        setNotice({ ok: false, text: result.error });
      }
    });
  }

  const priceValue = Number(price);
  const priceValid = Number.isInteger(priceValue) && priceValue > 0;

  return (
    <section className="rounded-3xl border border-transparent bg-surface p-3 shadow-raise sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, -1))}
          disabled={month <= first}
          aria-label={t.calendar.prev}
          className="grid size-11 place-items-center rounded-full hover:bg-subtle disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="size-5" />
        </button>
        <h2 className="text-lg font-semibold capitalize" aria-live="polite">
          {format(month, "LLLL yyyy", { locale: ka })}
        </h2>
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          disabled={month >= last}
          aria-label={t.calendar.next}
          className="grid size-11 place-items-center rounded-full hover:bg-subtle disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted">
        {t.calendar.weekdays.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: leading }, (_, i) => (
          <div key={`pad-${i}`} />
        ))}
        {days.map((date) => {
          const day = iso(date);
          const past = day < today;
          const source = bookedBy.get(day);
          const isBlocked = blockedSet.has(day);
          const special = prices[day];
          const isSelected = selectedSet.has(day);

          let tone = "bg-surface hover:bg-subtle";
          if (source) tone = sourceStyle[source];
          else if (isBlocked) tone = "bg-recess text-muted";
          else if (special) tone = "bg-accent-soft hover:bg-accent-soft/70";

          return (
            <button
              key={day}
              type="button"
              disabled={past}
              onClick={() => pick(day)}
              aria-pressed={isSelected}
              className={`relative flex aspect-square min-h-12 flex-col justify-between rounded-xl border p-1.5 text-left transition-colors sm:aspect-[5/4] sm:p-2 ${
                isSelected ? "border-accent ring-2 ring-accent" : "border-line"
              } ${past ? "cursor-default opacity-40" : tone}`}
            >
              <span className={`text-sm font-semibold tabular-nums ${day === today ? "text-accent-ink" : ""}`}>
                {date.getDate()}
              </span>
              <span className="truncate text-[10px] leading-tight sm:text-xs">
                {source ? (
                  <span className="font-semibold">{siteNames[source]}</span>
                ) : isBlocked ? (
                  <Lock className="size-3.5" aria-label={t.calendar.legend.blocked} />
                ) : (
                  <span className={special ? "font-bold text-accent-ink" : "text-muted"}>${special ?? basePrice}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
        <Legend swatch="border border-line bg-surface" label={t.calendar.legend.free} />
        <Legend swatch="bg-recess" label={t.calendar.legend.blocked} />
        <Legend swatch="bg-accent-soft" label={t.calendar.legend.special} />
        <Legend swatch={sourceStyle.airbnb} label="Airbnb" />
        <Legend swatch={sourceStyle.booking} label="Booking.com" />
      </ul>
      <p className="mt-3 text-xs leading-relaxed text-muted">{t.calendar.hint}</p>

      {notice && !from && (
        <p role="status" className={`mt-3 text-sm font-medium ${notice.ok ? "text-accent-ink" : "text-danger-ink"}`}>
          {notice.text}
        </p>
      )}

      {from && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface p-4 shadow-pop sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[440px] sm:-translate-x-1/2 sm:rounded-3xl sm:border-transparent">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold" aria-live="polite">
              {selected.length === 1 ? t.calendar.selectedOne : fill(t.calendar.selected, { n: selected.length })}
            </p>
            <button
              type="button"
              onClick={clear}
              aria-label={t.calendar.cancel}
              className="-mr-2 grid size-10 place-items-center rounded-full hover:bg-subtle"
            >
              <X className="size-5" />
            </button>
          </div>

          {externalSources.length > 0 && (
            <p className="mt-1 text-xs text-muted">
              {fill(t.calendar.bookedElsewhere, { site: externalSources.map((s) => siteNames[s]).join(" / ") })}
            </p>
          )}

          {own.length > 0 && (
            <>
              <button
                type="button"
                disabled={pending}
                onClick={() => save({ blocked: !allBlocked })}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink font-semibold text-white press hover:bg-ink/85 disabled:opacity-60"
              >
                {allBlocked ? <LockOpen className="size-4" /> : <Lock className="size-4" />}
                {allBlocked ? t.calendar.unblock : t.calendar.block}
              </button>

              <form
                className="mt-3 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (priceValid) save({ price: priceValue });
                }}
              >
                <label className="relative min-w-0 flex-1">
                  <span className="sr-only">{t.calendar.price}</span>
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">$</span>
                  <input
                    value={price}
                    onChange={(e) => setPrice(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    inputMode="numeric"
                    placeholder={String(basePrice)}
                    aria-label={t.calendar.price}
                    className="h-12 w-full rounded-full border border-line-strong bg-surface pl-8 pr-4 text-[16px] outline-none focus:border-ink"
                  />
                </label>
                <button
                  disabled={pending || !priceValid}
                  className="h-12 shrink-0 rounded-full bg-accent px-5 font-semibold text-white press hover:bg-accent-strong disabled:opacity-50"
                >
                  {t.calendar.savePrice}
                </button>
              </form>

              {own.some((d) => prices[d]) && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => save({ price: null })}
                  className="mt-2 w-full py-2 text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
                >
                  {t.calendar.resetPrice} (${basePrice})
                </button>
              )}
            </>
          )}

          {notice && !notice.ok && (
            <p role="alert" className="mt-2 text-sm text-danger-ink">
              {notice.text}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={`size-3.5 rounded ${swatch}`} />
      {label}
    </li>
  );
}
