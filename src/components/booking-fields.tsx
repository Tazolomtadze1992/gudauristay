"use client";

import { useState } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { enUS, ka, ru } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { addDays, differenceInCalendarDays, format, isAfter, isValid, parseISO, startOfToday } from "date-fns";
import { Minus, Plus } from "lucide-react";
import { plural, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { useIsWide } from "./ui/use-media";

export type { DateRange };

const pickerLocales = { en: enUS, ka, ru };

/** date-fns has proper Georgian/Russian month names; browser Intl data for "ka" is often missing. */
export const fmtDate = (d: Date, lang: Locale) => format(d, "d MMM", { locale: pickerLocales[lang] });
export const isoDate = (d: Date) => format(d, "yyyy-MM-dd");
export const nightsBetween = (r?: DateRange) =>
  r?.from && r?.to ? differenceInCalendarDays(r.to, r.from) : 0;

/** The nights of a stay by date ("2026-12-10"), check-in night first; empty until both dates are set. */
export function nightsOf(r?: DateRange): string[] {
  const n = nightsBetween(r);
  return n > 0 ? Array.from({ length: n }, (_, i) => isoDate(addDays(r!.from!, i))) : [];
}

export const parseDate = (s?: string) => {
  if (!s) return undefined;
  const d = parseISO(s);
  return isValid(d) ? d : undefined;
};

/**
 * Next range after clicking a day, the way Airbnb and wehost behave:
 * the first click sets check-in, the second (a later day) sets check-out,
 * a click on or before check-in moves check-in, and a click after a full range starts a new one.
 */
export function nextRange(range: DateRange | undefined, day: Date): DateRange {
  if (!range?.from || range.to || !isAfter(day, range.from)) return { from: day, to: undefined };
  return { from: range.from, to: day };
}

/** Which date the visitor is about to pick. */
export const pickingFor = (range?: DateRange): "checkIn" | "checkOut" =>
  range?.from && !range.to ? "checkOut" : "checkIn";

/** Two-month range calendar with a hover preview, a "what to pick next" hint and Clear / Done buttons. */
export function RangeCalendar({
  lang,
  t,
  range,
  onChange,
  onDone,
  showSummary = false,
  unavailable,
}: {
  lang: Locale;
  t: Dictionary["search"];
  range: DateRange | undefined;
  onChange: (r: DateRange | undefined) => void;
  onDone: () => void;
  /** Nights already taken ("2026-12-10"); those days can't be a check-in or fall inside a stay. */
  unavailable?: string[];
  /** Show Check-in / Check-out boxes above the calendar (for when the form fields are hidden). */
  showSummary?: boolean;
}) {
  const isWide = useIsWide("(min-width: 900px)");
  const [hovered, setHovered] = useState<Date>();
  const nights = nightsBetween(range);
  const picking = pickingFor(range);

  // While choosing check-out, preview the stay up to the hovered day.
  const preview = picking === "checkOut" && hovered && range?.from && isAfter(hovered, range.from) ? hovered : undefined;
  const from = range?.from;
  const taken = new Set(unavailable);
  // While choosing check-out, the stay can run up to the first taken night: the guest can still
  // check out that morning, but no later.
  const limit =
    picking === "checkOut" && from && taken.size
      ? [...taken].filter((d) => d > isoDate(from)).sort()[0]
      : undefined;
  const end = range?.to ?? (preview && limit && isoDate(preview) > limit ? undefined : preview);
  const isDisabled = (day: Date) => {
    if (day < startOfToday()) return true;
    const key = isoDate(day);
    if (picking === "checkOut" && from && isAfter(day, from)) return !!limit && key > limit;
    return taken.has(key);
  };

  const hint =
    nights > 0
      ? `${nights} ${plural(nights, t.nights, lang)}`
      : picking === "checkOut"
        ? t.selectCheckOut
        : t.selectCheckIn;

  return (
    <div onMouseLeave={() => setHovered(undefined)}>
      {showSummary && (
        <div className="mb-4 grid grid-cols-2 gap-1 rounded-2xl bg-subtle p-1">
          {(["checkIn", "checkOut"] as const).map((key) => {
            const date = key === "checkIn" ? range?.from : range?.to;
            const active = picking === key;
            return (
              <div
                key={key}
                className={`rounded-xl px-4 py-2 transition-colors ${active ? "bg-surface shadow-raise" : ""}`}
              >
                <div className="text-[11px] font-bold uppercase tracking-wide">{key === "checkIn" ? t.checkIn : t.checkOut}</div>
                <div className={`text-[15px] ${date ? "text-ink" : "text-muted"}`}>
                  {date ? fmtDate(date, lang) : t.addDate}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <DayPicker
        numberOfMonths={isWide ? 2 : 1}
        locale={pickerLocales[lang]}
        weekStartsOn={1}
        disabled={isDisabled}
        startMonth={new Date()}
        defaultMonth={range?.from}
        onDayClick={(day, modifiers) => {
          if (!modifiers.disabled) onChange(nextRange(range, day));
        }}
        onDayMouseEnter={(day) => setHovered(day)}
        modifiers={{
          start: from ? [from] : [],
          end: end ? [end] : [],
          band: from && end ? { after: from, before: end } : [],
          startBand: from && end ? [from] : [],
          endBand: from && end ? [end] : [],
          taken: (day: Date) => taken.has(isoDate(day)),
        }}
        modifiersClassNames={{
          start: "day-start",
          end: "day-end",
          band: "day-band",
          startBand: "day-start-band",
          endBand: "day-end-band",
          taken: "day-taken",
        }}
      />
      <div className="mt-3 flex items-center justify-between gap-4 border-t border-line pt-4">
        <p className={`text-sm ${nights > 0 ? "font-medium text-ink" : "text-muted"}`} aria-live="polite">
          {hint}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onChange(undefined)}
            disabled={!range?.from}
            className="rounded-full px-4 py-2 text-sm font-medium text-ink underline-offset-4 hover:underline disabled:text-muted/60 disabled:no-underline"
          >
            {t.clear}
          </button>
          <button type="button" onClick={onDone} className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white press hover:bg-ink/85">
            {t.done}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Adults + children counters. `max` caps the total (an apartment's capacity). */
export function GuestCounters({
  t,
  adults,
  childCount,
  onAdults,
  onChildren,
  max,
}: {
  t: Dictionary["search"];
  adults: number;
  childCount: number;
  onAdults: (n: number) => void;
  onChildren: (n: number) => void;
  max?: number;
}) {
  const full = max !== undefined && adults + childCount >= max;
  return (
    <>
      <Counter label={t.adults} hint={t.adultsHint} value={adults} min={0} max={full ? adults : 12} onChange={onAdults} t={t} />
      <div className="my-4 h-px bg-line" />
      <Counter
        label={t.children}
        hint={t.childrenHint}
        value={childCount}
        min={0}
        max={full ? childCount : 8}
        onChange={(n) => {
          onChildren(n);
          if (n > 0 && adults === 0) onAdults(1);
        }}
        t={t}
      />
    </>
  );
}

function Counter({
  label,
  hint,
  value,
  min,
  max,
  onChange,
  t,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  t: Dictionary["search"];
}) {
  const btn =
    "hit-area grid size-9 place-items-center rounded-full border border-line text-ink press hover:border-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-line";
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-[15px] font-semibold">{label}</div>
        <div className="text-sm text-muted">{hint}</div>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`${t.decrease}: ${label}`}>
          <Minus className="size-4" />
        </button>
        <span className="w-5 text-center tabular-nums" aria-live="polite">
          {value}
        </span>
        <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`${t.increase}: ${label}`}>
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}
