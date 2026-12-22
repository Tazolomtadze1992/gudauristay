"use client";

const uploaded = /^https:\/\/[^/]+\/storage\/v1\/object\/public\/listing-photos\/([^?#]+)/;

/**
 * Where next/image gets each photo size (set in next.config.ts). The site resizes its own photos
 * (see src/app/photos) because Vercel's built-in resizing stops after 5,000 photos a month on the
 * free plan, and every photo it hasn't saved yet then shows as broken.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const photo = src.match(uploaded);
  if (photo) return `/photos/${width}/${photo[1]}`;

  // Unsplash resizes its own photos.
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    return url.href;
  }
  return src;
}
