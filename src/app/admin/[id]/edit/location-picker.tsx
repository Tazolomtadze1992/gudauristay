/// <reference types="google.maps" />
"use client";

import { useEffect, useRef, useState } from "react";
import { loadMaps, onMapsAuthFailure } from "@/components/stay/google-map";
import { t } from "../../strings";

type Point = { lat: number; lng: number };

/** Six decimals is about 10 cm: plenty, and readable in the boxes below the map. */
const round = (n: number) => Math.round(n * 1e6) / 1e6;

/**
 * Google map with a pin the owner drags (or taps the map) to set the apartment's position. Below
 * it, the numbers themselves, which also work when the map can't load.
 */
export function LocationPicker({ apiKey, value, onChange }: { apiKey?: string; value: Point; onChange: (p: Point) => void }) {
  const el = useRef<HTMLDivElement>(null);
  const marker = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const map = useRef<google.maps.Map | null>(null);
  const change = useRef(onChange);
  const start = useRef(value);
  const [failed, setFailed] = useState(!apiKey);

  useEffect(() => {
    change.current = onChange;
  });

  useEffect(() => {
    const node = el.current;
    if (!node || !apiKey) return;
    let cancelled = false;
    const stop = onMapsAuthFailure(() => setFailed(true));

    (async () => {
      try {
        await loadMaps(apiKey, "ka");
        if (cancelled) return;
        const [{ Map }, { AdvancedMarkerElement }] = await Promise.all([
          google.maps.importLibrary("maps") as Promise<google.maps.MapsLibrary>,
          google.maps.importLibrary("marker") as Promise<google.maps.MarkerLibrary>,
        ]);
        if (cancelled) return;
        const m = new Map(node, {
          center: start.current,
          zoom: 16,
          mapId: "DEMO_MAP_ID",
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: true,
          gestureHandling: "cooperative",
          clickableIcons: false,
        });
        const pin = new AdvancedMarkerElement({ map: m, position: start.current, gmpDraggable: true, title: t.edit.location });
        const set = (ll: google.maps.LatLng | null) => {
          if (!ll) return;
          pin.position = ll;
          change.current({ lat: round(ll.lat()), lng: round(ll.lng()) });
        };
        pin.addListener("dragend", (e: google.maps.MapMouseEvent) => set(e.latLng));
        m.addListener("click", (e: google.maps.MapMouseEvent) => set(e.latLng));
        map.current = m;
        marker.current = pin;
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      stop();
    };
  }, [apiKey]);

  // Typed-in numbers move the pin too.
  useEffect(() => {
    const pin = marker.current;
    if (!pin) return;
    const at = pin.position as google.maps.LatLngLiteral | google.maps.LatLng | null;
    const lat = at instanceof google.maps.LatLng ? at.lat() : at?.lat;
    const lng = at instanceof google.maps.LatLng ? at.lng() : at?.lng;
    if (lat === value.lat && lng === value.lng) return;
    pin.position = value;
    map.current?.panTo(value);
  }, [value]);

  const number = (key: keyof Point, label: string) => (
    <label className="block min-w-0 flex-1">
      <span className="mb-1 block text-xs font-medium text-muted">{label}</span>
      <input
        type="number"
        step="0.000001"
        inputMode="decimal"
        value={value[key]}
        onChange={(e) => {
          const n = e.target.valueAsNumber;
          if (Number.isFinite(n)) onChange({ ...value, [key]: n });
        }}
        className="h-11 w-full rounded-xl border border-line-strong bg-surface px-3 text-[16px] tabular-nums outline-none focus:border-ink sm:text-sm"
      />
    </label>
  );

  return (
    <div>
      {!failed && <div ref={el} className="h-72 overflow-hidden rounded-2xl bg-subtle sm:h-96" role="region" aria-label={t.edit.location} />}
      <div className="mt-3 flex gap-3">
        {number("lat", t.edit.lat)}
        {number("lng", t.edit.lng)}
      </div>
    </div>
  );
}
