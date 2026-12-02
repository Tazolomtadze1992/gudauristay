"use client";

import type { Dictionary } from "@/i18n/dictionaries/en";
import { useMoney } from "../currency";

const BINS = 24;
const STEP = 5;

/** Histogram of nightly prices with a two-thumb slider, like wehost and Airbnb. Values are USD. */
export function PriceRange({
  bounds,
  prices,
  min,
  max,
  onChange,
  t,
}: {
  bounds: { min: number; max: number };
  prices: number[];
  min?: number;
  max?: number;
  onChange: (min: number | undefined, max: number | undefined) => void;
  t: Dictionary["filters"];
}) {
  const money = useMoney();
  const lo = min ?? bounds.min;
  const hi = max ?? bounds.max;
  const span = Math.max(bounds.max - bounds.min, 1);
  const frac = (v: number) => (v - bounds.min) / span;

  const size = span / BINS;
  const bins = Array.from({ length: BINS }, (_, i) =>
    prices.filter((p) => {
      const from = bounds.min + i * size;
      return p >= from && (i === BINS - 1 ? p <= bounds.max : p < from + size);
    }).length,
  );
  const peak = Math.max(1, ...bins);

  // Snapping back to an end means "no limit" on that side.
  const set = (nextLo: number, nextHi: number) =>
    onChange(nextLo <= bounds.min ? undefined : nextLo, nextHi >= bounds.max ? undefined : nextHi);

  return (
    // Sideways drags here move the thumbs; they must not start dragging the phone sheet.
    <div data-vaul-no-drag>
      <div className="flex h-16 items-end gap-[3px] px-3.5" aria-hidden>
        {bins.map((count, i) => {
          const mid = bounds.min + (i + 0.5) * size;
          return (
            <span
              key={i}
              className={`flex-1 rounded-t-[3px] transition-colors ${mid >= lo && mid <= hi ? "bg-accent" : "bg-line"}`}
              style={{ height: count ? `${25 + (count / peak) * 75}%` : "2px" }}
            />
          );
        })}
      </div>

      <div className="relative h-7">
        <div className="absolute inset-x-3.5 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-line" />
        <div
          className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-accent"
          style={{
            left: `calc(14px + (100% - 28px) * ${frac(lo)})`,
            right: `calc(14px + (100% - 28px) * ${1 - frac(hi)})`,
          }}
        />
        <input
          type="range"
          className="dual-range"
          min={bounds.min}
          max={bounds.max}
          step={STEP}
          value={lo}
          onChange={(e) => set(Math.min(Number(e.target.value), hi - STEP), hi)}
          aria-label={t.minimum}
          // Near the top end the low thumb must sit above the high one, or it can't be dragged back.
          style={{ zIndex: frac(lo) > 0.9 ? 2 : 1 }}
        />
        <input
          type="range"
          className="dual-range"
          min={bounds.min}
          max={bounds.max}
          step={STEP}
          value={hi}
          onChange={(e) => set(lo, Math.max(Number(e.target.value), lo + STEP))}
          aria-label={t.maximum}
        />
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <Box label={t.minimum} value={money.formatUsd(lo)} />
        <span className="h-px w-4 bg-line" />
        <Box label={t.maximum} value={money.formatUsd(hi)} />
      </div>
    </div>
  );
}

function Box({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 flex-1 rounded-2xl border border-line px-4 py-2.5 sm:max-w-40">
      <p className="text-xs text-muted">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}
