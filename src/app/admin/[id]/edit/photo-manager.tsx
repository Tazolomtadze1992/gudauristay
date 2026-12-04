"use client";

import { useRef } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ChevronLeft, ChevronRight, CircleAlert, ImagePlus, LoaderCircle, X } from "lucide-react";
import { fill, t } from "../../strings";

export type Photo = {
  key: string;
  /** Public address once uploaded. */
  url: string | null;
  /** Local copy shown while it uploads. */
  preview?: string;
  status: "ready" | "uploading" | "failed";
  name?: string;
};

/** A one-time upload link from the server (see `photoUploadTarget` and `sitePhotoUploadTarget`). */
export type UploadTarget = { ok: true; path: string; token: string; url: string } | { ok: false };

export const photosFrom = (urls: string[]): Photo[] => urls.map((url) => ({ key: url, url, status: "ready" }));

let storage: SupabaseClient | null = null;
const storageClient = (url: string, key: string) =>
  (storage ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }));

/** Phone photos are 3–10 MB; the site never shows them bigger than ~2400px, so shrink before sending. */
async function shrink(file: File, max = 2400): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode photo"))), "image/jpeg", 0.85),
  );
}

/**
 * Photo grid with upload, reorder and delete. `max` caps the count; with `max` 1 it is a single
 * photo that a new upload replaces.
 */
export function PhotoManager({
  uploadTarget,
  storageUrl,
  storageKey,
  photos,
  setPhotos,
  max = Infinity,
}: {
  /** Asks the server where the next photo goes. */
  uploadTarget: () => Promise<UploadTarget>;
  max?: number;
  storageUrl: string;
  storageKey: string;
  photos: Photo[];
  setPhotos: (update: (photos: Photo[]) => Photo[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const single = max === 1;
  const ready = photos.filter((p) => p.status === "ready").length;
  const busy = photos.some((p) => p.status === "uploading");
  // A single photo is replaced, so one more is always welcome there.
  const room = single ? 1 : Math.max(0, max - photos.filter((p) => p.status !== "failed").length);

  const patch = (key: string, change: Partial<Photo>) =>
    setPhotos((list) => list.map((p) => (p.key === key ? { ...p, ...change } : p)));

  async function uploadOne(file: File) {
    const key = crypto.randomUUID();
    let blob: Blob = file;
    try {
      blob = await shrink(file);
    } catch {
      // Unusual formats the browser can't draw go up as they are (storage accepts JPEG, PNG, WebP).
    }
    setPhotos((list) => [...list, { key, url: null, preview: URL.createObjectURL(blob), status: "uploading", name: file.name }]);
    try {
      const target = await uploadTarget();
      if (!target.ok) throw new Error("No upload link");
      const { error } = await storageClient(storageUrl, storageKey)
        .storage.from("listing-photos")
        .uploadToSignedUrl(target.path, target.token, blob, { contentType: blob.type || "image/jpeg" });
      if (error) throw error;
      // The old single photo stays until the new one has arrived, then gives way to it.
      if (single) setPhotos((list) => list.filter((p) => p.key === key).map((p) => ({ ...p, url: target.url, status: "ready" })));
      else patch(key, { url: target.url, status: "ready" });
    } catch (e) {
      console.error("Photo upload failed:", e);
      patch(key, { status: "failed" });
    }
  }

  async function upload(files: FileList | null) {
    const queue = [...(files ?? [])].slice(0, room);
    if (input.current) input.current.value = "";
    // Three at a time keeps a phone on mobile data responsive.
    await Promise.all(
      Array.from({ length: Math.min(3, queue.length) }, async () => {
        for (let file = queue.shift(); file; file = queue.shift()) await uploadOne(file);
      }),
    );
  }

  const move = (from: number, to: number) =>
    setPhotos((list) => {
      if (to < 0 || to >= list.length) return list;
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });

  const remove = (key: string) => setPhotos((list) => list.filter((p) => p.key !== key));

  const roundButton =
    "grid size-9 place-items-center rounded-full bg-white/95 text-ink shadow-raise press hover:bg-white disabled:opacity-0";

  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.key} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-subtle">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview, may be a local blob */}
            <img
              src={photo.url ?? photo.preview}
              alt=""
              className={`size-full object-cover ${photo.status === "ready" ? "" : "opacity-50"}`}
            />
            {i === 0 && photo.status === "ready" && !single && (
              <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold shadow-raise">
                {t.edit.cover}
              </span>
            )}
            {photo.status === "uploading" && (
              <span className="absolute inset-0 grid place-items-center text-sm font-semibold text-ink">
                <span className="flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 shadow-raise">
                  <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" />
                  {t.edit.uploading}
                </span>
              </span>
            )}
            {photo.status === "failed" && (
              <span className="absolute inset-x-2 bottom-2 flex items-start gap-1.5 rounded-xl bg-white/95 p-2 text-xs text-danger-ink shadow-raise">
                <CircleAlert className="mt-px size-3.5 shrink-0" />
                {fill(t.edit.uploadFailed, { name: photo.name ?? "" })}
              </span>
            )}
            <button
              type="button"
              onClick={() => remove(photo.key)}
              aria-label={t.edit.removePhoto}
              className={`absolute right-2 top-2 ${roundButton}`}
            >
              <X className="size-4" />
            </button>
            {photo.status === "ready" && !single && (
              <div className="absolute inset-x-2 bottom-2 flex justify-between">
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label={t.edit.moveLeft} className={roundButton}>
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, i + 1)}
                  disabled={i === photos.length - 1}
                  aria-label={t.edit.moveRight}
                  className={roundButton}
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </li>
        ))}
        {room > 0 && !(single && busy) && (
          <li>
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line-strong px-2 text-center text-sm font-semibold text-muted transition-colors hover:border-ink hover:text-ink"
            >
              <ImagePlus className="size-6" />
              {single ? (ready ? t.site.replacePhoto : t.site.addPhoto) : t.edit.addPhotos}
            </button>
          </li>
        )}
      </ul>
      <input ref={input} type="file" accept="image/*" multiple={room > 1} hidden onChange={(e) => upload(e.target.files)} />
    </div>
  );
}
