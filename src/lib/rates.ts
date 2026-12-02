import "server-only";
import { cacheLife } from "next/cache";
import type { Rates } from "./currency";

// Used only if the National Bank of Georgia API is unreachable.
const FALLBACK: Rates = { usdGel: 2.7, eurGel: 3.0, date: "", live: false };

/**
 * Official daily rates from the National Bank of Georgia (free, no API key).
 * Cached for hours, so the bank is asked a few times a day, not on every visit.
 */
export async function getRates(): Promise<Rates> {
  "use cache";
  cacheLife("hours");

  try {
    const res = await fetch(
      "https://nbg.gov.ge/gw/api/ct/monetarypolicy/currencies/en/json/?currencies=USD&currencies=EUR",
    );
    if (!res.ok) return FALLBACK;
    const [day] = (await res.json()) as {
      date: string;
      currencies: { code: string; quantity: number; rate: number }[];
    }[];
    const rate = (code: string) => {
      const c = day.currencies.find((x) => x.code === code);
      return c ? c.rate / c.quantity : undefined;
    };
    const usdGel = rate("USD");
    const eurGel = rate("EUR");
    if (!usdGel || !eurGel) return FALLBACK;
    return { usdGel, eurGel, date: day.date.slice(0, 10), live: true };
  } catch {
    return FALLBACK;
  }
}
