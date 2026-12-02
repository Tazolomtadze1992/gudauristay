import { MapPin } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { GoogleMap } from "./google-map";

const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

/**
 * Approximate location (never the exact door). Uses Google Maps when a key is set in
 * NEXT_PUBLIC_GOOGLE_MAPS_API_KEY, otherwise — or if Google fails — a static OpenStreetMap preview.
 */
export function LocationMap({
  lat,
  lng,
  lang,
  place,
  label,
  openLabel,
}: {
  lat: number;
  lng: number;
  lang: Locale;
  place: string;
  label: string;
  openLabel: string;
}) {
  const osm = <OsmPreview lat={lat} lng={lng} label={label} />;
  return (
    <div>
      <div className="relative h-80 overflow-hidden rounded-3xl bg-subtle sm:h-[420px]">
        {googleKey ? <GoogleMap apiKey={googleKey} lat={lat} lng={lng} lang={lang} label={label} fallback={osm} /> : osm}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-sm">
        <span className="flex items-center gap-1.5 text-muted">
          <MapPin className="size-4 text-ink" />
          <span className="font-medium text-ink">{place}</span> {label}
        </span>
        {/* A plain Google Maps link needs no key; on phones it opens the Google Maps app. */}
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 font-medium text-accent-ink underline-offset-4 hover:underline"
        >
          {openLabel}
        </a>
      </div>
    </div>
  );
}

/** The iframe is shifted up-left to hide its zoom buttons; the map credit stays visible. */
function OsmPreview({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const bbox = [lng - 0.025, lat - 0.009, lng + 0.025, lat + 0.009].join("%2C");
  return (
    <>
      <iframe
        title={label}
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik`}
        className="pointer-events-none absolute -left-14 -top-14 h-[calc(100%+3.5rem)] w-[calc(100%+3.5rem)] border-0 grayscale-[35%]"
        loading="lazy"
      />
      <span className="pointer-events-none absolute left-[calc(50%-1.75rem)] top-[calc(50%-1.75rem)] size-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent bg-accent/20" />
    </>
  );
}
