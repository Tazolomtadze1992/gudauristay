"use client";

import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { Check, Eye, EyeOff, Languages, LoaderCircle, Trash2 } from "lucide-react";
import { locales, type Locale } from "@/i18n/config";
import type { AdminListing } from "@/lib/listing-store";
import { amenityKeys, type Amenity } from "@/lib/listings";
import { deleteListing, photoUploadTarget, saveListing, translateTexts, type ListingForm } from "../../listing-actions";
import { t } from "../../strings";
import { LocationPicker } from "./location-picker";
import { PhotoManager, photosFrom, type Photo } from "./photo-manager";

type Point = { lat: number; lng: number };
type Lines = Record<Locale, string>;

/** Georgian first: the owner writes in Georgian, the others are translations. */
const editOrder: Locale[] = ["ka", "en", "ru"];

/** Everything on the screen except photos. Numbers stay text while typing (an empty box is allowed). */
type Draft = {
  hidden: boolean;
  title: Lines;
  description: Lines;
  highlights: Lines;
  priceUsd: string;
  guests: string;
  bedrooms: string;
  beds: string;
  bathrooms: string;
  gondolaMeters: string;
  location: Point;
  amenities: Amenity[];
};

function draftOf(l: AdminListing): Draft {
  const lines = (pick: (l: Locale) => string) => Object.fromEntries(locales.map((x) => [x, pick(x)])) as Lines;
  return {
    hidden: l.hidden,
    // The site shows a fallback for empty languages; the editor shows what was really typed.
    title: lines((x) => l.title[x]),
    description: lines((x) => l.description[x]),
    highlights: lines((x) => l.highlights[x].join("\n")),
    priceUsd: l.priceUsd ? String(l.priceUsd) : "",
    guests: String(l.guests),
    bedrooms: String(l.bedrooms),
    beds: String(l.beds),
    bathrooms: String(l.bathrooms),
    gondolaMeters: String(l.gondolaMeters),
    location: l.location,
    amenities: l.amenities,
  };
}

function formOf(d: Draft, photos: Photo[]): ListingForm {
  const num = (s: string) => (s.trim() === "" ? -1 : Number(s));
  const split = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
  return {
    hidden: d.hidden,
    title: d.title,
    description: d.description,
    highlights: Object.fromEntries(locales.map((l) => [l, split(d.highlights[l])])) as Record<Locale, string[]>,
    priceUsd: num(d.priceUsd),
    guests: num(d.guests),
    bedrooms: num(d.bedrooms),
    beds: num(d.beds),
    bathrooms: num(d.bathrooms),
    gondolaMeters: num(d.gondolaMeters),
    location: d.location,
    amenities: d.amenities,
    images: photos.filter((p) => p.status === "ready" && p.url).map((p) => p.url!),
  };
}

export function ListingEditor({
  listing,
  originalTexts,
  amenityLabels,
  canTranslate,
  mapsKey,
  storageUrl,
  storageKey,
}: {
  listing: AdminListing;
  /** The texts as stored, without the site's fallback for empty languages. */
  originalTexts: Pick<Draft, "title" | "description" | "highlights">;
  amenityLabels: Record<Amenity, string>;
  canTranslate: boolean;
  mapsKey?: string;
  storageUrl: string;
  storageKey: string;
}) {
  const initial = useMemo(() => ({ ...draftOf(listing), ...originalTexts }), [listing, originalTexts]);
  const [draft, setDraft] = useState<Draft>(initial);
  const [photos, setPhotos] = useState<Photo[]>(() => photosFrom(listing.images));
  const [saved, setSaved] = useState(() => JSON.stringify(formOf(initial, photosFrom(listing.images))));
  const [lang, setLang] = useState<Locale>("ka");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [saving, startSave] = useTransition();
  const [translating, startTranslate] = useTransition();

  const form = formOf(draft, photos);
  const dirty = JSON.stringify(form) !== saved;
  const uploading = photos.some((p) => p.status === "uploading");

  // Warn before closing the tab or reloading with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setNotice(null);
    setDraft((d) => ({ ...d, [key]: value }));
  };
  const setText = (key: "title" | "description" | "highlights", value: string) =>
    set(key, { ...draft[key], [lang]: value });

  function save() {
    const snapshot = JSON.stringify(form);
    startSave(async () => {
      const result = await saveListing(listing.id, form);
      if (result.ok) {
        setSaved(snapshot);
        setNotice({ ok: true, text: t.edit.saved });
      } else {
        setNotice({ ok: false, text: result.error });
      }
    });
  }

  function translate() {
    setTranslateError(null);
    const others = (["en", "ru"] as const).some((l) => draft.title[l] || draft.description[l] || draft.highlights[l]);
    if (others && !window.confirm(t.edit.translateOverwrite)) return;
    startTranslate(async () => {
      const result = await translateTexts({
        title: draft.title.ka,
        description: draft.description.ka,
        highlights: draft.highlights.ka.split("\n").filter((s) => s.trim()),
      });
      if (!result.ok) return setTranslateError(result.error);
      setNotice(null);
      setDraft((d) => ({
        ...d,
        title: { ...d.title, en: result.en.title, ru: result.ru.title },
        description: { ...d.description, en: result.en.description, ru: result.ru.description },
        highlights: { ...d.highlights, en: result.en.highlights.join("\n"), ru: result.ru.highlights.join("\n") },
      }));
      setLang("en");
    });
  }

  const textField =
    "w-full rounded-xl border border-line-strong bg-surface px-4 text-[16px] outline-none transition-colors placeholder:text-muted/60 focus:border-ink";
  const filled = (l: Locale) => Boolean(draft.title[l] || draft.description[l] || draft.highlights[l]);

  return (
    <div className="mt-6 space-y-5">
      <Card>
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              {draft.hidden ? <EyeOff className="size-5 text-muted" /> : <Eye className="size-5 text-accent-ink" />}
              {t.edit.visibility}
            </h2>
            <p className="mt-1 text-sm text-muted">{draft.hidden ? t.edit.visibleOff : t.edit.visibleOn}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={!draft.hidden}
            aria-label={t.edit.visibility}
            onClick={() => set("hidden", !draft.hidden)}
            className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${draft.hidden ? "bg-line-strong" : "bg-accent"}`}
          >
            <span
              className={`absolute top-1 size-6 rounded-full bg-white shadow-raise transition-[left] ${draft.hidden ? "left-1" : "left-7"}`}
            />
          </button>
        </div>
      </Card>

      <Card title={t.edit.photos} help={t.edit.photosHelp}>
        <PhotoManager
          uploadTarget={() => photoUploadTarget(listing.id)}
          storageUrl={storageUrl}
          storageKey={storageKey}
          photos={photos}
          setPhotos={(update) => {
            setNotice(null);
            setPhotos(update);
          }}
        />
      </Card>

      <Card title={t.edit.texts}>
        <div className="flex gap-1 rounded-full bg-subtle p-1" role="tablist">
          {editOrder.map((l) => (
              <button
                key={l}
                type="button"
                role="tab"
                aria-selected={lang === l}
                onClick={() => setLang(l)}
                className={`flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition-colors ${
                  lang === l ? "bg-surface shadow-raise" : "text-muted hover:text-ink"
                }`}
              >
                {t.edit.languages[l]}
                {!filled(l) && <span className="size-1.5 rounded-full bg-warning-ink" aria-hidden />}
              </button>
            ))}
        </div>

        <div className="mt-4 space-y-4" role="tabpanel">
          {lang !== "ka" && !filled(lang) && (
            <p className="rounded-xl bg-warning-soft p-3 text-sm text-warning-ink">{t.edit.emptyLanguage}</p>
          )}
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">{t.edit.title}</span>
            <input
              lang={lang}
              value={draft.title[lang]}
              maxLength={120}
              onChange={(e) => setText("title", e.target.value)}
              className={`${textField} h-12`}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">{t.edit.description}</span>
            <textarea
              lang={lang}
              value={draft.description[lang]}
              maxLength={2000}
              rows={8}
              onChange={(e) => setText("description", e.target.value)}
              className={`${textField} py-3 leading-relaxed`}
            />
            <span className="mt-1 block text-xs text-muted">{t.edit.descriptionHelp}</span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">{t.edit.highlights}</span>
            <textarea
              lang={lang}
              value={draft.highlights[lang]}
              rows={4}
              onChange={(e) => setText("highlights", e.target.value)}
              className={`${textField} py-3 leading-relaxed`}
            />
            <span className="mt-1 block text-xs text-muted">{t.edit.highlightsHelp}</span>
          </label>
        </div>

        {canTranslate && (
          <div className="mt-5 border-t border-line pt-5">
            <button
              type="button"
              onClick={translate}
              disabled={translating}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line-strong font-semibold hover:bg-subtle disabled:opacity-60"
            >
              {translating ? (
                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
              ) : (
                <Languages className="size-4" />
              )}
              {translating ? t.edit.translating : t.edit.translate}
            </button>
            <p className={`mt-2 text-xs ${translateError ? "text-danger-ink" : "text-muted"}`} role={translateError ? "alert" : undefined}>
              {translateError ?? t.edit.translateHelp}
            </p>
          </div>
        )}
      </Card>

      <Card title={t.edit.details}>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <NumberField label={t.edit.price} prefix="$" value={draft.priceUsd} onChange={(v) => set("priceUsd", v)} wide />
          <NumberField label={t.edit.guests} value={draft.guests} onChange={(v) => set("guests", v)} />
          <NumberField label={t.edit.bedrooms} value={draft.bedrooms} onChange={(v) => set("bedrooms", v)} />
          <NumberField label={t.edit.beds} value={draft.beds} onChange={(v) => set("beds", v)} />
          <NumberField label={t.edit.bathrooms} value={draft.bathrooms} onChange={(v) => set("bathrooms", v)} />
        </div>
        <p className="mt-2 text-xs text-muted">{t.edit.priceHelp}</p>
      </Card>

      <Card title={t.edit.amenities}>
        <div className="flex flex-wrap gap-2">
          {amenityKeys.map((key) => {
            const on = draft.amenities.includes(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => set("amenities", on ? draft.amenities.filter((a) => a !== key) : [...draft.amenities, key])}
                className={`flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors ${
                  on ? "border-ink bg-ink text-white" : "border-line-strong hover:border-ink"
                }`}
              >
                {on && <Check className="size-4" />}
                {amenityLabels[key]}
              </button>
            );
          })}
        </div>
      </Card>

      <Card title={t.edit.location} help={t.edit.locationHelp}>
        <LocationPicker apiKey={mapsKey} value={draft.location} onChange={(p) => set("location", p)} />
        <div className="mt-4 max-w-56">
          <NumberField label={t.edit.gondola} value={draft.gondolaMeters} onChange={(v) => set("gondolaMeters", v)} />
        </div>
      </Card>

      <DeleteCard listingId={listing.id} />

      {/* Save bar: fixed at the bottom on phones, floating on larger screens. */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface p-4 shadow-pop sm:inset-x-auto sm:bottom-6 sm:left-1/2 sm:w-[440px] sm:-translate-x-1/2 sm:rounded-3xl sm:border-transparent">
        <div className="flex items-center gap-3">
          <p
            role="status"
            className={`min-w-0 flex-1 text-sm font-medium ${
              notice ? (notice.ok ? "text-accent-ink" : "text-danger-ink") : dirty ? "text-ink" : "text-muted"
            }`}
          >
            {notice ? notice.text : uploading ? t.edit.uploading : dirty ? t.edit.unsaved : t.edit.saved}
          </p>
          <button
            type="button"
            onClick={save}
            disabled={!dirty || saving || uploading}
            className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-white press hover:bg-accent-strong disabled:opacity-50"
          >
            {saving && <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />}
            {saving ? t.edit.saving : t.edit.save}
          </button>
        </div>
      </div>
    </div>
  );
}

function Card({ title, help, children }: { title?: string; help?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-transparent bg-surface p-5 shadow-raise">
      {title && <h2 className="text-lg font-semibold">{title}</h2>}
      {help && <p className="mt-1 text-sm leading-relaxed text-muted">{help}</p>}
      <div className={title ? "mt-4" : ""}>{children}</div>
    </section>
  );
}

function NumberField({
  label,
  value,
  onChange,
  prefix,
  wide = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  prefix?: string;
  wide?: boolean;
}) {
  return (
    <label className={`block ${wide ? "col-span-2 sm:col-span-1" : ""}`}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <span className="relative block">
        {prefix && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">{prefix}</span>}
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className={`h-12 w-full rounded-xl border border-line-strong bg-surface text-[16px] tabular-nums outline-none focus:border-ink ${
            prefix ? "pl-8 pr-4" : "px-4"
          }`}
        />
      </span>
    </label>
  );
}

function DeleteCard({ listingId }: { listingId: string }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <section className="rounded-3xl border border-danger-ink/20 bg-surface p-5">
      <h2 className="text-lg font-semibold">{t.edit.danger}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">{t.edit.dangerHelp}</p>
      {asking ? (
        <div className="mt-4">
          <p className="text-sm font-semibold text-danger-ink">{t.edit.removeConfirm}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const result = await deleteListing(listingId);
                  if (!result.ok) setError(result.error);
                })
              }
              className="flex h-11 items-center gap-2 rounded-full bg-danger-ink px-5 font-semibold text-white press disabled:opacity-60"
            >
              {pending ? <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" /> : <Trash2 className="size-4" />}
              {t.edit.removeYes}
            </button>
            <button type="button" onClick={() => setAsking(false)} className="h-11 rounded-full px-5 font-medium text-muted hover:bg-subtle hover:text-ink">
              {t.edit.cancel}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="mt-4 flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 font-semibold text-danger-ink hover:bg-subtle"
        >
          <Trash2 className="size-4" />
          {t.edit.remove}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger-ink">
          {error}
        </p>
      )}
    </section>
  );
}
