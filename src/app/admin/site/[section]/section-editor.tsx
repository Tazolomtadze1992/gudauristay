"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { locales, type Locale } from "@/i18n/config";
import type { SectionValues } from "@/lib/site-content";
import type { Pair, SiteSection, TextField, TextValue } from "@/lib/site-fields";
import { PhotoManager, photosFrom, type Photo } from "../../[id]/edit/photo-manager";
import { saveSiteSection, sitePhotoUploadTarget, type SectionForm } from "../../site-actions";
import { fill, t } from "../../strings";
import { Card, SaveBar, textField, useUnsavedWarning, type Notice } from "../parts";

/** Georgian first: the owner writes in Georgian, the others are translations. */
const editOrder: Locale[] = ["ka", "en", "ru"];

/** What is on screen for one field in one language. Lists of lines are typed as one text, a line each. */
type Typed = string | Pair[];
type Texts = Record<string, Record<Locale, Typed>>;
type Photos = Record<string, Photo[]>;

function typedOf(field: TextField, value: TextValue | undefined): Typed {
  if (field.kind === "pairs") {
    return Array.isArray(value)
      ? value.filter((p): p is Pair => typeof p === "object" && p !== null).map((p) => ({ title: p.title ?? "", text: p.text ?? "" }))
      : [];
  }
  if (field.kind === "lines") return Array.isArray(value) ? value.filter((x) => typeof x === "string").join("\n") : "";
  return typeof value === "string" ? value : "";
}

const textsOf = (section: SiteSection, values: SectionValues): Texts =>
  Object.fromEntries(
    section.texts.map((f) => [
      f.path,
      Object.fromEntries(locales.map((l) => [l, typedOf(f, values.texts[f.path]?.[l])])) as Record<Locale, Typed>,
    ]),
  );

const photosOf = (section: SiteSection, values: SectionValues): Photos =>
  Object.fromEntries(section.photos.map((p) => [p.key, photosFrom(values.photos[p.key] ?? [])]));

function formOf(section: SiteSection, texts: Texts, photos: Photos): SectionForm {
  const value = (f: TextField, typed: Typed): TextValue => {
    if (typeof typed !== "string") return typed.map((p) => ({ title: p.title.trim(), text: p.text.trim() })).filter((p) => p.title || p.text);
    if (f.kind === "lines") return typed.split("\n").map((x) => x.trim()).filter(Boolean);
    return typed.trim();
  };
  return {
    texts: Object.fromEntries(
      section.texts.map((f) => [f.path, Object.fromEntries(locales.map((l) => [l, value(f, texts[f.path][l])]))]),
    ),
    photos: Object.fromEntries(
      section.photos.map((slot) => [
        slot.key,
        (photos[slot.key] ?? []).filter((p) => p.status === "ready" && p.url).map((p) => p.url!).slice(0, slot.max),
      ]),
    ),
  };
}

export function SectionEditor({
  section,
  values,
  storageUrl,
  storageKey,
}: {
  section: SiteSection;
  values: SectionValues;
  storageUrl: string;
  storageKey: string;
}) {
  const fresh = JSON.stringify(values);
  const [source, setSource] = useState(fresh);
  const [texts, setTexts] = useState<Texts>(() => textsOf(section, values));
  const [photos, setPhotos] = useState<Photos>(() => photosOf(section, values));
  const [saved, setSaved] = useState(() => JSON.stringify(formOf(section, textsOf(section, values), photosOf(section, values))));
  const [lang, setLang] = useState<Locale>("ka");
  const [notice, setNotice] = useState<Notice>(null);
  const [saving, startSave] = useTransition();

  const form = formOf(section, texts, photos);
  const dirty = JSON.stringify(form) !== saved;
  const uploading = Object.values(photos).some((list) => list.some((p) => p.status === "uploading"));
  useUnsavedWarning(dirty);

  // After a save the server sends back what the site now shows: a field left empty gets its
  // built-in text again, a removed photo its built-in picture. Show that instead of the blanks.
  if (fresh !== source && !dirty && !uploading) {
    setSource(fresh);
    setTexts(textsOf(section, values));
    setPhotos(photosOf(section, values));
    setSaved(JSON.stringify(formOf(section, textsOf(section, values), photosOf(section, values))));
  }

  const setText = (path: string, value: Typed) => {
    setNotice(null);
    setTexts((all) => ({ ...all, [path]: { ...all[path], [lang]: value } }));
  };

  function save() {
    const snapshot = JSON.stringify(form);
    startSave(async () => {
      const result = await saveSiteSection(section.id, form);
      if (result.ok) {
        setSaved(snapshot);
        setNotice({ ok: true, text: t.edit.saved });
      } else {
        setNotice({ ok: false, text: result.error });
      }
    });
  }

  return (
    <div className="mt-6 space-y-5">
      {section.texts.length > 0 && (
        <Card title={t.site.texts} help={`${t.site.languageHint} ${t.site.emptyHint}`}>
          <div className="sticky top-16 z-10 -mx-1 flex gap-1 rounded-full bg-subtle p-1 shadow-raise" role="tablist">
            {editOrder.map((l) => (
              <button
                key={l}
                type="button"
                role="tab"
                aria-selected={lang === l}
                onClick={() => setLang(l)}
                className={`flex h-10 flex-1 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  lang === l ? "bg-surface shadow-raise" : "text-muted hover:text-ink"
                }`}
              >
                {t.edit.languages[l]}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-5" role="tabpanel">
            {section.texts.map((f) => {
              const typed = texts[f.path][lang];
              if (typeof typed !== "string") {
                return <PairsField key={f.path} field={f} lang={lang} pairs={typed} onChange={(v) => setText(f.path, v)} />;
              }
              return (
                <label key={f.path} className="block">
                  <span className="mb-1.5 block text-sm font-semibold">{f.label}</span>
                  {f.kind === "text" ? (
                    <input
                      lang={lang}
                      value={typed}
                      maxLength={300}
                      onChange={(e) => setText(f.path, e.target.value)}
                      className={`${textField} h-12`}
                    />
                  ) : (
                    <textarea
                      lang={lang}
                      value={typed}
                      maxLength={f.kind === "lines" ? 12000 : 4000}
                      rows={f.kind === "lines" ? Math.max(5, typed.split("\n").length + 1) : 5}
                      onChange={(e) => setText(f.path, e.target.value)}
                      className={`${textField} py-3 leading-relaxed`}
                    />
                  )}
                  {(f.help || f.kind === "lines") && (
                    <span className="mt-1 block text-xs leading-relaxed text-muted">{f.help ?? t.edit.highlightsHelp}</span>
                  )}
                </label>
              );
            })}
          </div>
        </Card>
      )}

      {section.photos.map((slot) => {
        const limit = slot.max > 1 ? fill(t.site.photoLimit, { n: slot.max }) : "";
        const none = !(photos[slot.key] ?? []).length;
        return (
          <Card key={slot.key} title={slot.label} help={[slot.help, limit].filter(Boolean).join(" ") || undefined}>
            <PhotoManager
              uploadTarget={sitePhotoUploadTarget}
              max={slot.max}
              storageUrl={storageUrl}
              storageKey={storageKey}
              photos={photos[slot.key] ?? []}
              setPhotos={(update) => {
                setNotice(null);
                setPhotos((all) => ({ ...all, [slot.key]: update(all[slot.key] ?? []) }));
              }}
            />
            {none && <p className="mt-3 text-xs leading-relaxed text-muted">{t.site.noPhoto}</p>}
          </Card>
        );
      })}

      <SaveBar dirty={dirty} saving={saving} uploading={uploading} notice={notice} onSave={save} />
    </div>
  );
}

/** A list of title + text items, e.g. the points of the owners block. */
function PairsField({
  field,
  lang,
  pairs,
  onChange,
}: {
  field: TextField;
  lang: Locale;
  pairs: Pair[];
  onChange: (pairs: Pair[]) => void;
}) {
  const patch = (i: number, change: Partial<Pair>) => onChange(pairs.map((p, n) => (n === i ? { ...p, ...change } : p)));

  return (
    <fieldset>
      <legend className="mb-1.5 block text-sm font-semibold">{field.label}</legend>
      {field.help && <p className="mb-2 text-xs leading-relaxed text-muted">{field.help}</p>}
      {!pairs.length && <p className="mb-2 text-sm text-muted">{t.site.noPairs}</p>}
      <ul className="space-y-3">
        {pairs.map((pair, i) => (
          // Items have no identity of their own; their place in the list is the key.
          <li key={i} className="rounded-2xl bg-subtle p-3">
            <div className="flex items-center gap-2">
              <input
                lang={lang}
                value={pair.title}
                maxLength={200}
                placeholder={t.site.pairTitle}
                aria-label={`${field.label} ${i + 1}: ${t.site.pairTitle}`}
                onChange={(e) => patch(i, { title: e.target.value })}
                className={`${textField} h-11 min-w-0 flex-1 font-semibold placeholder:font-normal`}
              />
              <button
                type="button"
                onClick={() => onChange(pairs.filter((_, n) => n !== i))}
                aria-label={t.site.removePair}
                className="grid size-11 shrink-0 place-items-center rounded-full text-muted press hover:bg-surface hover:text-danger-ink"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <textarea
              lang={lang}
              value={pair.text}
              maxLength={1000}
              rows={3}
              placeholder={t.site.pairText}
              aria-label={`${field.label} ${i + 1}: ${t.site.pairText}`}
              onChange={(e) => patch(i, { text: e.target.value })}
              className={`${textField} mt-2 py-3 leading-relaxed`}
            />
          </li>
        ))}
      </ul>
      {pairs.length < 20 && (
        <button
          type="button"
          onClick={() => onChange([...pairs, { title: "", text: "" }])}
          className="mt-3 flex h-11 items-center gap-1.5 rounded-full border border-line-strong pl-4 pr-5 text-sm font-semibold hover:bg-subtle"
        >
          <Plus className="size-4" />
          {t.site.addPair}
        </button>
      )}
    </fieldset>
  );
}
