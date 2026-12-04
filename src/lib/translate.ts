import "server-only";

/**
 * Machine translation for the admin panel's "translate from Georgian" button, via Google Cloud
 * Translation (500,000 characters a month free). Off until GOOGLE_TRANSLATE_API_KEY is set; the
 * owner can still fill in every language by hand.
 */
const key = process.env.GOOGLE_TRANSLATE_API_KEY;

export const canTranslate = Boolean(key);

/** Translates each text from Georgian; keeps the order. Empty texts stay empty. */
export async function translateFromGeorgian(texts: string[], target: "en" | "ru"): Promise<string[]> {
  if (!key) throw new Error("GOOGLE_TRANSLATE_API_KEY is not set");
  const filled = texts.map((t, i) => [t.trim(), i] as const).filter(([t]) => t);
  if (!filled.length) return texts.map(() => "");

  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: filled.map(([t]) => t), source: "ka", target, format: "text" }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Translation failed: HTTP ${res.status} ${await res.text()}`);
  const json = (await res.json()) as { data: { translations: { translatedText: string }[] } };

  const out = texts.map(() => "");
  filled.forEach(([, i], n) => (out[i] = json.data.translations[n]?.translatedText ?? ""));
  return out;
}
