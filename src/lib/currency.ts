export type Currency = "USD" | "EUR" | "GEL";
export const currencies: Currency[] = ["GEL", "USD", "EUR"];

/** How many lari one unit of each currency costs, plus the date the rate is valid for. */
export type Rates = { usdGel: number; eurGel: number; date: string; live: boolean };

/** All prices are stored in USD; this converts them for display. */
export function convertFromUsd(usd: number, to: Currency, rates: Rates) {
  if (to === "USD") return usd;
  const gel = usd * rates.usdGel;
  return to === "GEL" ? gel : gel / rates.eurGel;
}

export const currencySymbol: Record<Currency, string> = { GEL: "₾", USD: "$", EUR: "€" };
