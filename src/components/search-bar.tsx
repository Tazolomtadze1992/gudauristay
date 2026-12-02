"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import * as Popover from "@radix-ui/react-popover";
import { CalendarDays, Search, Users, X } from "lucide-react";
import { plural, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import {
  fmtDate,
  GuestCounters,
  isoDate,
  parseDate,
  RangeCalendar,
  type DateRange,
} from "./booking-fields";
import { Dialog } from "./ui/dialog";
import { useIsPhone, useIsWide } from "./ui/use-media";

export type SearchInitial = {
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
};

type Panel = "dates" | "guests";
const PANELS: Panel[] = ["dates", "guests"];

export function SearchBar({
  lang,
  t,
  guestForms,
  initial,
  keepFilters = false,
}: {
  lang: Locale;
  t: Dictionary["search"];
  guestForms: Dictionary["stays"]["guests"];
  initial?: SearchInitial;
  /** On the stays page: keep the current filters when the dates or guests change. */
  keepFilters?: boolean;
}) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const phone = useIsPhone();
  const rowLayout = useIsWide("(min-width: 768px)");
  const [panel, setPanel] = useState<Panel | null>(null);
  // The panel keeps its content while it animates closed (panel is already null by then).
  const [lastPanel, setLastPanel] = useState<Panel>("dates");
  // When switching dates ↔ guests, the old panel stays a moment to fade out under the new one.
  const [prevPanel, setPrevPanel] = useState<Panel | null>(null);
  const [leaving, setLeaving] = useState<Panel | null>(null);
  if (panel !== prevPanel) {
    setPrevPanel(panel);
    setLeaving(panel && prevPanel ? prevPanel : null);
    if (panel) setLastPanel(panel);
  }
  const shown = panel ?? lastPanel;

  const [range, setRange] = useState<DateRange | undefined>(() => {
    const from = parseDate(initial?.checkIn);
    return from ? { from, to: parseDate(initial?.checkOut) } : undefined;
  });
  const [adults, setAdults] = useState(initial?.adults ?? 0);
  const [children, setChildren] = useState(initial?.children ?? 0);
  const close = useCallback(() => setPanel(null), []);
  const toggle = (p: Panel) => setPanel(panel === p ? null : p);

  const guests = adults + children;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams(keepFilters ? window.location.search : "");
    for (const k of ["checkin", "checkout", "adults", "children"]) q.delete(k);
    if (range?.from) q.set("checkin", isoDate(range.from));
    if (range?.to) q.set("checkout", isoDate(range.to));
    if (adults) q.set("adults", String(adults));
    if (children) q.set("children", String(children));
    setPanel(null);
    router.push(`/${lang}/stays${q.size ? `?${q}` : ""}`);
  }

  const open = panel !== null;

  /*
   * Like Airbnb, the picker is one card that never closes while you switch: the white pill slides
   * to the box you picked, and the card moves and resizes to fit the new panel while its content
   * crossfades. Positions are written straight to the elements, so nothing re-renders per frame.
   */
  const pill = useRef<HTMLSpanElement>(null);
  const segments = useRef<Partial<Record<Panel, HTMLButtonElement | null>>>({});
  // In a row, the guests box also holds the search button, and the pill wraps both (as on Airbnb).
  const guestsBox = useRef<HTMLDivElement>(null);
  const pillShown = useRef(false);
  const placePill = useCallback(() => {
    const el = pill.current;
    const b = bar.current;
    const target = !panel
      ? null
      : panel === "guests" && rowLayout
        ? guestsBox.current
        : segments.current[panel];
    if (!el || !b) return;
    if (!target) {
      el.style.opacity = "0";
      pillShown.current = false;
      return;
    }
    // Opening: the pill appears where it is; only switching slides it.
    const appear = !pillShown.current;
    if (appear) el.style.transition = "opacity 150ms ease";
    const box = target.getBoundingClientRect();
    const origin = b.getBoundingClientRect();
    el.style.translate = `${box.left - origin.left - b.clientLeft}px ${box.top - origin.top - b.clientTop}px`;
    el.style.width = `${box.width}px`;
    el.style.height = `${box.height}px`;
    el.style.opacity = "1";
    if (appear) {
      void el.offsetWidth;
      el.style.transition = "";
    }
    pillShown.current = true;
  }, [panel, rowLayout]);
  useLayoutEffect(placePill, [placePill]);

  const card = useRef<HTMLDivElement | null>(null);
  const content = useRef<HTMLDivElement | null>(null);
  const cardShown = useRef(false);
  /** Sizes the layer under the bar to the bar, so panels can size and align against it. */
  const sizeLayer = useCallback(() => {
    const layer = card.current?.parentElement;
    const b = bar.current;
    if (!layer || !b) return 0;
    layer.style.width = `${b.offsetWidth}px`;
    layer.style.setProperty("--bar-w", `${b.offsetWidth}px`);
    return b.offsetWidth;
  }, []);
  const placeCard = useCallback(() => {
    const c = card.current;
    const inner = content.current;
    if (!c || !inner) return;
    const barW = sizeLayer();
    const w = Math.min(inner.offsetWidth, barW);
    // Dates sit centred under the bar; guests line up with its right edge.
    const x = inner.dataset.panel === "guests" ? barW - w : (barW - w) / 2;
    // The first placement after opening is instant; the card scales in where it lands.
    const appear = !cardShown.current;
    if (appear) c.style.transition = "none";
    c.style.width = `${w}px`;
    c.style.height = `${inner.offsetHeight}px`;
    c.style.translate = `${x}px 0px`;
    if (appear) {
      void c.offsetWidth;
      c.style.transition = "";
    }
    cardShown.current = true;
  }, [sizeLayer]);

  // The panel's size can change on its own too (a calendar month with an extra week).
  const contentObserver = useRef<ResizeObserver | null>(null);
  const attachContent = useCallback(
    (el: HTMLDivElement | null) => {
      contentObserver.current?.disconnect();
      content.current = el;
      if (!el) return;
      contentObserver.current = new ResizeObserver(placeCard);
      contentObserver.current.observe(el);
    },
    [placeCard],
  );
  const attachCard = useCallback(
    (el: HTMLDivElement | null) => {
      card.current = el;
      if (el) sizeLayer();
      else cardShown.current = false;
    },
    [sizeLayer],
  );

  // Window resizes move the boxes, so follow them.
  useEffect(() => {
    const b = bar.current;
    if (!b) return;
    const observer = new ResizeObserver(() => {
      placePill();
      placeCard();
    });
    observer.observe(b);
    return () => observer.disconnect();
  }, [placePill, placeCard]);
  const datesLabel = range?.from
    ? `${fmtDate(range.from, lang)} – ${range.to ? fmtDate(range.to, lang) : "…"}`
    : t.addDates;
  // Like Airbnb: while a picker is open the bar dims and the box being filled in is raised (by
  // the sliding pill behind it).
  const segment = (active: boolean) =>
    `relative flex min-w-0 flex-1 items-center gap-3 rounded-full px-5 py-3 text-left transition-[background-color] md:py-2.5 ${
      active ? "" : open ? "hover:bg-recess-hover" : "hover:bg-subtle/70"
    }`;
  const panelBox = (p: Panel) =>
    p === "dates"
      ? "w-max max-w-[var(--bar-w)] p-4 sm:p-6"
      : rowLayout
        ? "w-80 p-5"
        : "w-[var(--bar-w)] p-5";

  const calendar = (
    <RangeCalendar
      lang={lang}
      t={t}
      range={range}
      onChange={setRange}
      onDone={close}
      showSummary={phone}
    />
  );
  const counters = (
    <GuestCounters
      t={t}
      adults={adults}
      childCount={children}
      onAdults={setAdults}
      onChildren={setChildren}
    />
  );

  return (
    <form
      ref={ref}
      onSubmit={submit}
      className="relative mx-auto w-full max-w-4xl"
      role="search"
    >
      {/* Tablets and up: the picker drops down from the bar. */}
      <Popover.Root open={open && !phone} onOpenChange={(o) => !o && close()}>
        <Popover.Anchor asChild>
          <div
            ref={bar}
            className={`relative flex flex-col gap-1 rounded-4xl border border-transparent p-2 shadow-pop transition-colors md:flex-row md:items-center md:gap-0 md:rounded-full ${
              open ? "bg-recess" : "bg-surface"
            }`}
          >
            <span
              ref={pill}
              aria-hidden
              className="search-pill pointer-events-none absolute left-0 top-0 rounded-full border border-transparent bg-surface opacity-0 shadow-float"
            />
            <button
              type="button"
              ref={(el) => {
                segments.current.dates = el;
              }}
              className={`${segment(panel === "dates")} md:flex-[1.15]`}
              onClick={() => toggle("dates")}
              aria-expanded={panel === "dates"}
            >
              <CalendarDays className="size-5 shrink-0 text-accent-ink" />
              <Field
                label={t.dates}
                value={datesLabel}
                filled={!!range?.from}
              />
            </button>

            <span
              className={`mx-1 hidden h-8 w-px md:block ${open ? "bg-transparent" : "bg-line"}`}
            />

            <div
              ref={guestsBox}
              className={`relative flex flex-col gap-1 md:flex-1 md:flex-row md:items-center md:rounded-full md:transition-[background-color] ${
                panel === "guests"
                  ? ""
                  : open
                    ? "md:hover:bg-recess-hover"
                    : "md:hover:bg-subtle/70"
              }`}
            >
              <button
                type="button"
                ref={(el) => {
                  segments.current.guests = el;
                }}
                className={`${segment(panel === "guests")} md:hover:bg-transparent`}
                onClick={() => toggle("guests")}
                aria-expanded={panel === "guests"}
              >
                <Users className="size-5 shrink-0 text-accent-ink" />
                <Field
                  label={t.guests}
                  value={
                    guests
                      ? `${guests} ${plural(guests, guestForms, lang)}`
                      : t.addGuests
                  }
                  filled={guests > 0}
                />
              </button>

              {/* A round button while the bar is idle; it widens to show its label once a picker
                is open. (Stacked on narrow screens, it always shows the label.) */}
              <button
                type="submit"
                className="relative flex h-12 shrink-0 items-center justify-center rounded-full bg-accent px-[15px] text-[15px] font-semibold text-white press hover:bg-accent-strong md:mx-1.5"
              >
                <Search className="size-[18px] shrink-0" />
                <span
                  className={`grid transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none ${
                    open
                      ? "grid-cols-[1fr]"
                      : "grid-cols-[1fr] md:grid-cols-[0fr]"
                  }`}
                >
                  {/* The gap sits inside the clipped part, so the idle button is a true circle. */}
                  <span className="overflow-hidden">
                    <span className="block whitespace-nowrap pl-2">{t.search}</span>
                  </span>
                </span>
              </button>
            </div>
          </div>
        </Popover.Anchor>

        <Popover.Portal>
          {/* A see-through layer as wide as the bar, holding the one card that moves inside it.
              Clicks on its empty parts reach the page (and close the picker). */}
          <Popover.Content
            side="bottom"
            sideOffset={12}
            align="start"
            avoidCollisions={false}
            // The bar's own buttons switch or close the panel; a press on them isn't "outside".
            onInteractOutside={(e) =>
              ref.current?.contains(e.target as Node) && e.preventDefault()
            }
            className="search-layer pointer-events-none z-30 outline-none"
          >
            <div
              ref={attachCard}
              className="search-card pointer-events-auto relative overflow-hidden rounded-3xl border border-transparent bg-surface shadow-pop"
            >
              {PANELS.map((p) =>
                p === shown || p === leaving ? (
                  <div
                    key={p}
                    ref={p === shown ? attachContent : undefined}
                    data-panel={p}
                    aria-hidden={p !== shown || undefined}
                    inert={p !== shown}
                    onAnimationEnd={(e) =>
                      p !== shown &&
                      e.target === e.currentTarget &&
                      setLeaving(null)
                    }
                    className={`absolute left-0 top-0 ${p === shown ? "search-panel-in" : "search-panel-out pointer-events-none"} ${panelBox(p)}`}
                  >
                    {p === "dates" ? calendar : counters}
                  </div>
                ) : null,
              )}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      {/* Phones: the picker is a bottom sheet, so it's never opened off-screen below the bar. */}
      {phone && (
        <Dialog
          open={open}
          onClose={close}
          label={shown === "dates" ? t.dates : t.guests}
        >
          <div className="overflow-y-auto overscroll-contain px-4 pb-5 pt-2">
            <div className="mb-3 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">
                {shown === "dates" ? t.dates : t.guests}
              </h2>
              <button
                type="button"
                onClick={close}
                className="-mr-2 grid size-11 place-items-center rounded-full press hover:bg-subtle"
                aria-label={t.close}
              >
                <X className="size-5" />
              </button>
            </div>
            {shown === "dates" ? (
              calendar
            ) : (
              <>
                {counters}
                <button
                  type="button"
                  onClick={close}
                  className="mt-6 h-12 w-full rounded-full bg-ink text-[15px] font-semibold text-white press hover:bg-ink/85"
                >
                  {t.done}
                </button>
              </>
            )}
          </div>
        </Dialog>
      )}
    </form>
  );
}

export function Field({
  label,
  value,
  filled,
}: {
  label: string;
  value: string;
  filled: boolean;
}) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="text-xs font-semibold text-ink">{label}</span>
      <span
        className={`truncate text-[15px] ${filled ? "text-ink" : "text-muted"}`}
      >
        {value}
      </span>
    </span>
  );
}
