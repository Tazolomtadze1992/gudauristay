"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { parseFilters, withFilters, type Filters } from "@/lib/filters";

/**
 * Filters and guests live in the URL, so a filtered list can be shared
 * and survives a reload. Writes use history.replaceState, which Next keeps in sync with
 * useSearchParams without a server round trip — filtering stays instant.
 */
export function useStayParams() {
  const params = useSearchParams();
  const qs = params.toString();

  return useMemo(() => {
    const sp = new URLSearchParams(qs);
    const replace = (next: URLSearchParams) => {
      const s = next.toString();
      window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
    };
    const filters = parseFilters(sp);
    const guests = (Number(sp.get("adults")) || 0) + (Number(sp.get("children")) || 0);

    // Only dates and guests travel on to the stay page.
    const carry = new URLSearchParams();
    for (const k of ["checkin", "checkout", "adults", "children"]) {
      const v = sp.get(k);
      if (v) carry.set(k, v);
    }

    return {
      filters,
      guests,
      cardQuery: carry.toString(),
      setFilters: (f: Filters) => replace(withFilters(sp, f)),
    };
  }, [qs]);
}
