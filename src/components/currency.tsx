"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { convertFromUsd, currencies, currencySymbol, type Currency, type Rates } from "@/lib/currency";

const STORAGE_KEY = "currency";
const listeners = new Set<() => void>();

function readStored(): Currency | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return currencies.includes(v as Currency) ? (v as Currency) : null;
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

type Ctx = { currency: Currency; defaultCurrency: Currency; setCurrency: (c: Currency) => void; rates: Rates };
const CurrencyContext = createContext<Ctx | null>(null);

export function CurrencyProvider({
  rates,
  defaultCurrency,
  children,
}: {
  rates: Rates;
  defaultCurrency: Currency;
  children: ReactNode;
}) {
  const currency = useSyncExternalStore(
    subscribe,
    () => readStored() ?? defaultCurrency,
    () => defaultCurrency,
  );

  const setCurrency = useCallback((c: Currency) => {
    try {
      localStorage.setItem(STORAGE_KEY, c);
    } catch {}
    listeners.forEach((l) => l());
  }, []);

  return (
    <CurrencyContext.Provider value={{ currency, defaultCurrency, setCurrency, rates }}>{children}</CurrencyContext.Provider>
  );
}

const noSubscribe = () => () => {};

/**
 * Server HTML always uses the default currency. Parts of the page that stream in later
 * (inside Suspense) hydrate after the provider has already switched to the saved one, so each
 * consumer shows the default until its own hydration is done, then the saved currency.
 */
export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return hydrated ? ctx : { ...ctx, currency: ctx.defaultCurrency };
}

/**
 * Money helpers in the visitor's currency.
 * `amount` converts USD and rounds to whole units; `format` adds the symbol.
 * Add up `amount`s (not USD) so a total always equals the lines shown above it.
 */
export function useMoney() {
  const { currency, rates } = useCurrency();
  return useMemo(() => {
    const amount = (usd: number) => Math.round(convertFromUsd(usd, currency, rates));
    const format = (value: number) => `${currencySymbol[currency]}${value.toLocaleString("en-US")}`;
    return { amount, format, formatUsd: (usd: number) => format(amount(usd)) };
  }, [currency, rates]);
}

/** Returns a formatter that turns a USD amount into the visitor's currency, e.g. "₾311". */
export function useFormatUsd() {
  return useMoney().formatUsd;
}

/** Shows a USD price in the visitor's chosen currency. */
export function Price({ usd, className }: { usd: number; className?: string }) {
  const format = useFormatUsd();
  return <span className={className}>{format(usd)}</span>;
}
