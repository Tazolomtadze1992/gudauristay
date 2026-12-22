import sharp from "sharp";
import { photoWidths } from "@/lib/photo-sizes";
import { supabaseUrl } from "@/lib/supabase/env";

/** Every upload gets a new file name, so a photo at a given address never changes. */
const forever = "public, max-age=31536000, s-maxage=31536000, immutable";

const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });

/**
 * An uploaded photo at one of the site's widths, e.g. /photos/640/studio/1f2e….jpg. Each size is
 * made once and then served from Vercel's cache.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ width: string; path: string[] }> }) {
  const { width: rawWidth, path } = await params;
  const width = Number(rawWidth);
  if (!supabaseUrl || !photoWidths.includes(width)) return notFound();
  if (!path.every((part) => /^[\w-][\w.-]*$/.test(part))) return notFound();

  const original = `${supabaseUrl}/storage/v1/object/public/listing-photos/${path.join("/")}`;
  const source = await fetch(original, { signal: AbortSignal.timeout(15_000) }).catch(() => null);
  if (!source) return new Response("Photo storage did not answer", { status: 502, headers: { "Cache-Control": "no-store" } });
  if (!source.ok) return notFound();

  try {
    const photo = await sharp(await source.arrayBuffer())
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 75 })
      .toBuffer();
    return new Response(new Uint8Array(photo), { headers: { "Content-Type": "image/webp", "Cache-Control": forever } });
  } catch (error) {
    // A format sharp can't read: the browser may still manage the original.
    console.error("Photo not resized:", path.join("/"), error);
    return new Response(null, { status: 307, headers: { Location: original, "Cache-Control": "no-store" } });
  }
}
