/// <reference types="google.maps" />
"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";

type MapsWindow = Window & { __gmReady?: () => void; gm_authFailure?: () => void };

let loader: Promise<void> | null = null;
let authFailed = false;
const authListeners = new Set<() => void>();

/** Calls `listener` if Google rejects the key (now or later); returns an unsubscribe function. */
export function onMapsAuthFailure(listener: () => void) {
  if (authFailed) listener();
  authListeners.add(listener);
  return () => void authListeners.delete(listener);
}

/** Loads the Maps JavaScript API once per page. */
export function loadMaps(key: string, lang: Locale) {
  if (loader) return loader;
  loader = new Promise<void>((resolve, reject) => {
    const w = window as MapsWindow;
    w.__gmReady = () => resolve();
    // Google calls this global when the key is wrong, unrestricted for this domain, or billing is off.
    w.gm_authFailure = () => {
      authFailed = true;
      authListeners.forEach((l) => l());
    };
    const s = document.createElement("script");
    const q = new URLSearchParams({ key, v: "weekly", loading: "async", language: lang, region: "GE", callback: "__gmReady" });
    s.src = `https://maps.googleapis.com/maps/api/js?${q}`;
    s.async = true;
    s.onerror = () => {
      loader = null;
      reject(new Error("Google Maps failed to load"));
    };
    document.head.appendChild(s);
  });
  return loader;
}

/** Brand blue (sky-500, TBC #4ba5e4) as hex: Google Maps shapes take hex, not oklch(). */
const ACCENT = "#4ba5e4";

/**
 * Google map with a soft circle for the approximate area and a home badge in the middle (like
 * Airbnb). The script loads only when the map is about to scroll into view, so visitors who never
 * reach it don't count toward the monthly free allowance. Falls back to `fallback` on any error.
 */
export function GoogleMap({
  apiKey,
  lat,
  lng,
  lang,
  label,
  fallback,
}: {
  apiKey: string;
  lat: number;
  lng: number;
  lang: Locale;
  label: string;
  fallback: ReactNode;
}) {
  const el = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(authFailed);

  useEffect(() => {
    const node = el.current;
    if (!node || failed) return;
    let cancelled = false;
    const onAuthFail = () => setFailed(true);
    authListeners.add(onAuthFail);

    const start = async () => {
      try {
        await loadMaps(apiKey, lang);
        if (cancelled) return;
        const { Map, Circle, OverlayView } = (await google.maps.importLibrary("maps")) as google.maps.MapsLibrary;
        const center = { lat, lng };
        const map = new Map(node, {
          center,
          zoom: 15,
          disableDefaultUI: true,
          zoomControl: true,
          fullscreenControl: true,
          // Two fingers to pan on phones, Ctrl/⌘ + scroll to zoom: the page keeps scrolling normally.
          gestureHandling: "cooperative",
          clickableIcons: false,
          styles: [{ featureType: "poi.business", stylers: [{ visibility: "off" }] }],
        });
        new Circle({ map, center, radius: 220, strokeColor: ACCENT, strokeOpacity: 0.9, strokeWeight: 2, fillColor: ACCENT, fillOpacity: 0.16 });

        class HomeBadge extends OverlayView {
          div?: HTMLDivElement;
          onAdd() {
            this.div = document.createElement("div");
            this.div.className = "map-home";
            this.div.innerHTML =
              '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>';
            this.getPanes()?.overlayMouseTarget.appendChild(this.div);
          }
          draw() {
            const p = this.getProjection()?.fromLatLngToDivPixel(new google.maps.LatLng(center));
            if (p && this.div) this.div.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
          }
          onRemove() {
            this.div?.remove();
          }
        }
        new HomeBadge().setMap(map);
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        start();
      },
      { rootMargin: "400px" },
    );
    io.observe(node);

    return () => {
      cancelled = true;
      io.disconnect();
      authListeners.delete(onAuthFail);
    };
  }, [apiKey, lat, lng, lang, failed]);

  if (failed) return <>{fallback}</>;
  return <div ref={el} role="region" aria-label={label} className="size-full" />;
}
