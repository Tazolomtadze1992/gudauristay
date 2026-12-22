"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { scrollBehavior } from "@/lib/motion";
import * as RadixDialog from "@radix-ui/react-dialog";
import { aspectOf, containedBox, cornersOf, flyPhoto, onScreen, prefersReducedMotion } from "./photo-flight";

type Labels = { showAllPhotos: string; close: string; photo: string; prev: string; next: string };

/** How long the viewer's backdrop and controls take to fade out (matches .viewer-fade in globals.css). */
const FADE_OUT_MS = 200;

/**
 * Where each photo sits in the 4×2 desktop grid. Five or more: one large photo and four tiles.
 * Fewer still fill the grid: 1 full width, 2 halves, 3 large + two wide, 4 large + 2 + one wide.
 * Each tile rounds the corner of the grid it sits in, so its edge line follows the curve.
 */
function tileClass(i: number, n: number) {
  if (n === 1) return "col-span-4 row-span-2 rounded-3xl";
  if (i === 0) return "col-span-2 row-span-2 rounded-l-3xl";
  if (n === 2) return "col-span-2 row-span-2 rounded-r-3xl";
  if (n === 3) return `col-span-2 ${i === 1 ? "rounded-tr-3xl" : "rounded-br-3xl"}`;
  if (n === 4) return i === 2 ? "rounded-tr-3xl" : i === 3 ? "col-span-2 rounded-br-3xl" : "";
  return i === 2 ? "rounded-tr-3xl" : i === 4 ? "rounded-br-3xl" : "";
}

export function Gallery({ images, title, t }: { images: string[]; title: string; t: Labels }) {
  const [viewer, setViewer] = useState<number | null>(null);
  const [mobileIndex, setMobileIndex] = useState(0);
  const close = useCallback(() => setViewer(null), []);
  const tiles = images.slice(1, 5);
  const phoneStrip = useRef<HTMLDivElement>(null);
  const gridTiles = useRef<(HTMLButtonElement | null)[]>([]);

  /**
   * The photo's place on the page, for the viewer to grow out of and shrink back into: the slide
   * in the phone strip (scrolled to that photo first), or its tile in the grid. Null when it has no
   * place on screen (a photo past the grid's five), and the viewer simply fades instead.
   */
  const placeOf = useCallback((i: number): HTMLElement | null => {
    const strip = phoneStrip.current;
    if (strip && strip.offsetParent !== null) {
      strip.scrollLeft = i * strip.clientWidth;
      const slide = strip.children[i] as HTMLElement | undefined;
      return slide && onScreen(slide) ? slide : null;
    }
    const tile = gridTiles.current[i];
    return tile && tile.getClientRects().length > 0 && onScreen(tile) ? tile : null;
  }, []);

  return (
    <>
      {/* Phones: swipeable strip */}
      <div className="relative -mx-4 sm:hidden">
        <div
          ref={phoneStrip}
          className="no-scrollbar flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
          onScroll={(e) => {
            const el = e.currentTarget;
            setMobileIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
        >
          {images.map((src, i) => (
            <button key={src} type="button" onClick={() => setViewer(i)} className="relative h-full w-full shrink-0 snap-center">
              <Image src={src} alt={`${t.photo} ${i + 1}`} fill priority={i === 0} sizes="100vw" className="object-cover" />
            </button>
          ))}
        </div>
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white">
          {mobileIndex + 1} / {images.length}
        </span>
      </div>

      {/* Tablets and up: one large photo + four tiles, like the homepage cards */}
      <div className="relative hidden h-[380px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl sm:grid lg:h-[460px]">
        {[images[0], ...tiles].map((src, i) => (
          <button
            key={src}
            ref={(el) => {
              gridTiles.current[i] = el;
            }}
            type="button"
            onClick={() => setViewer(i)}
            className={`photo-edge group relative overflow-hidden bg-subtle ${tileClass(i, tiles.length + 1)}`}
            aria-label={`${t.photo} ${i + 1}`}
          >
            <Image
              src={src}
              alt=""
              fill
              priority={i === 0}
              sizes={
                tiles.length === 0
                  ? "(min-width: 1280px) 1280px, 100vw"
                  : i === 0 || tiles.length === 1
                    ? "(min-width: 1280px) 640px, 50vw"
                    : "(min-width: 1280px) 320px, 25vw"
              }
              className="object-cover transition-transform duration-400 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-none"
            />
            <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setViewer(0)}
          className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full border border-transparent bg-surface px-4 py-2 text-sm font-medium text-ink shadow-float press hover:bg-subtle"
        >
          <Images className="size-4" />
          {t.showAllPhotos}
        </button>
      </div>

      <Viewer images={images} title={title} start={viewer} onClose={close} placeOf={placeOf} t={t} />
    </>
  );
}

/**
 * Full-screen photos. The photos sit in a native scroll-snap strip, so on phones the photo follows
 * the finger 1:1 and a flick carries momentum, one photo per swipe. Arrows, thumbnails and the
 * keyboard scroll the same strip; the counter and thumbnails follow whatever is on screen.
 *
 * Opening, the tapped photo grows out of its tile while the dark backdrop and controls fade in.
 * Closing, whichever photo is on screen shrinks back into its tile (see photo-flight.ts).
 */
function Viewer({
  images,
  title,
  start,
  onClose,
  placeOf,
  t,
}: {
  images: string[];
  title: string;
  /** Photo to open on; null while closed. */
  start: number | null;
  onClose: () => void;
  /** The photo's tile on the page, to grow from and shrink back into. */
  placeOf: (i: number) => HTMLElement | null;
  t: Labels;
}) {
  const count = images.length;
  const strip = useRef<HTMLDivElement | null>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  // The strip, once it's on the page. Radix mounts the dialog's portal a render after opening, so
  // the flight below waits for this rather than for `start`.
  const [stripEl, setStripEl] = useState<HTMLDivElement | null>(null);

  // The photo on screen. Kept after closing so the viewer doesn't go blank while it fades out.
  const [current, setCurrent] = useState(start ?? 0);
  const [openedAt, setOpenedAt] = useState(start);
  // While closing, the backdrop and controls fade out before the dialog goes away.
  const [closing, setClosing] = useState(false);
  // The same, readable at once: Escape and a click can both ask to close before React re-renders.
  const closingNow = useRef(false);
  if (start !== openedAt) {
    setOpenedAt(start);
    setClosing(false);
    if (start !== null) setCurrent(start);
  }

  /** Ends the opening flight early (e.g. closed mid-flight); null when nothing is flying. */
  const endOpening = useRef<(() => void) | null>(null);

  /** The viewer's photo element for photo i. */
  const photoAt = (i: number) => strip.current?.children[i]?.querySelector("img") ?? null;

  // Open: grow the tapped photo out of its tile. Runs before paint, so the copy is in place on the
  // first frame and the real photo never shows at full size first.
  useLayoutEffect(() => {
    closingNow.current = false;
    if (!stripEl || start === null || prefersReducedMotion()) return;
    const tile = placeOf(start);
    const photo = photoAt(start);
    const tileImg = tile?.querySelector("img");
    if (!tile || !photo || !tileImg?.currentSrc) return;

    const aspect = aspectOf(tileImg) ?? aspectOf(photo) ?? 3 / 2;
    const flight = flyPhoto({
      src: tileImg.currentSrc,
      small: tile.getBoundingClientRect(),
      corners: cornersOf(tile),
      large: containedBox(photo, aspect),
      direction: "open",
    });
    photo.style.opacity = "0";

    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      flight.animation.cancel();
      flight.remove();
      photo.style.opacity = "";
      endOpening.current = null;
    };
    endOpening.current = end;
    // The copy is the tile's smaller image; keep it until the full-size photo has loaded.
    flight.animation.finished
      .then(() => (photo.complete ? undefined : new Promise((r) => {
        photo.addEventListener("load", r, { once: true });
        photo.addEventListener("error", r, { once: true });
        setTimeout(r, 3000);
      })))
      .then(end, end);
    return end;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per opening, when the strip mounts
  }, [stripEl]);

  // Close: shrink the photo on screen back into its tile, or just fade when it has no tile.
  const requestClose = useCallback(() => {
    if (closingNow.current) return;
    closingNow.current = true;
    endOpening.current?.();
    setClosing(true);

    const photo = photoAt(current);
    const tile = prefersReducedMotion() ? null : placeOf(current);
    const tileImg = tile?.querySelector("img");
    if (!photo || !tile || !tileImg) {
      setTimeout(onClose, FADE_OUT_MS);
      return;
    }
    const aspect = aspectOf(photo) ?? aspectOf(tileImg) ?? 3 / 2;
    const flight = flyPhoto({
      src: photo.complete && photo.naturalWidth ? photo.currentSrc : tileImg.currentSrc,
      small: tile.getBoundingClientRect(),
      corners: cornersOf(tile),
      large: containedBox(photo, aspect),
      direction: "close",
    });
    photo.style.opacity = "0";
    const done = () => {
      onClose();
      // Lift the copy off once the tile underneath is showing again.
      requestAnimationFrame(flight.remove);
    };
    flight.animation.finished.then(done, done);
  }, [current, onClose, placeOf]);

  // When the strip appears, jump (no glide) to the photo that was tapped.
  const attachStrip = useCallback(
    (el: HTMLDivElement | null) => {
      strip.current = el;
      if (el && start !== null) el.scrollLeft = start * el.clientWidth;
      setStripEl(el);
    },
    [start],
  );

  const show = useCallback((i: number, behavior: ScrollBehavior) => {
    const el = strip.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior });
    // An instant jump updates the counter now; a glide updates it as it passes the halfway point.
    if (behavior === "auto") setCurrent(i);
  }, []);

  /** Next/previous. Wrapping around from the last photo to the first jumps instead of gliding past them all. */
  const step = useCallback(
    (dir: 1 | -1, behavior: ScrollBehavior) => {
      const next = current + dir;
      if (next < 0 || next >= count) show((next + count) % count, "auto");
      else show(next, behavior);
    },
    [current, count, show],
  );

  useEffect(() => {
    if (start === null) return;
    // Arrow keys get used in quick succession, so they switch instantly rather than animate.
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1, "auto");
      if (e.key === "ArrowLeft") step(-1, "auto");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [start, step]);

  useEffect(() => {
    thumbs.current?.children[current]?.scrollIntoView({ block: "nearest", inline: "center", behavior: scrollBehavior() });
  }, [current]);

  const arrow =
    "absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur press hover:bg-white/20 sm:grid";

  return (
    <RadixDialog.Root open={start !== null} onOpenChange={(open) => !open && requestClose()}>
      <RadixDialog.Portal>
        <RadixDialog.Content
          aria-describedby={undefined}
          data-closing={closing}
          className="photo-viewer on-inverse fixed inset-0 z-[60] flex flex-col text-white outline-none"
        >
          <RadixDialog.Title className="sr-only">{title}</RadixDialog.Title>
          <div aria-hidden className="viewer-fade absolute inset-0 -z-10 bg-inverse" />
          <div className="viewer-fade flex items-center justify-between px-4 py-4 sm:px-6">
            <span className="text-sm tabular-nums text-white/70" aria-live="polite">
              {current + 1} / {count}
            </span>
            <p className="mx-4 hidden truncate text-sm font-medium sm:block">{title}</p>
            <button
              type="button"
              onClick={requestClose}
              className="flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm press hover:bg-white/20"
            >
              <X className="size-4" />
              {t.close}
            </button>
          </div>

          <div className="viewer-fade relative min-h-0 flex-1">
            <div
              ref={attachStrip}
              onScroll={(e) => {
                const el = e.currentTarget;
                const i = Math.round(el.scrollLeft / el.clientWidth);
                setCurrent((c) => (c === i ? c : i));
              }}
              // snap-always: one photo per swipe, however hard the flick. overscroll-contain stops
              // a swipe past the last photo from triggering the browser's back gesture.
              className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain"
            >
              {images.map((src, i) => (
                <div key={src} className="relative h-full w-full shrink-0 snap-center snap-always">
                  <Image
                    src={src}
                    alt={`${t.photo} ${i + 1}`}
                    fill
                    sizes="100vw"
                    loading={start !== null && Math.abs(i - start) <= 1 ? "eager" : "lazy"}
                    className="object-contain px-0 sm:px-20"
                  />
                </div>
              ))}
            </div>
            <button type="button" onClick={() => step(-1, scrollBehavior())} className={`${arrow} left-4`} aria-label={t.prev}>
              <ChevronLeft className="size-6 [--icon-stroke:2px]" />
            </button>
            <button type="button" onClick={() => step(1, scrollBehavior())} className={`${arrow} right-4`} aria-label={t.next}>
              <ChevronRight className="size-6 [--icon-stroke:2px]" />
            </button>
          </div>

          <div ref={thumbs} className="viewer-fade no-scrollbar flex gap-2 overflow-x-auto overflow-y-hidden px-4 py-4 sm:justify-center">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                // A neighbour glides over; a jump across several photos cuts straight to it.
                onClick={() => show(i, Math.abs(i - current) === 1 ? scrollBehavior() : "auto")}
                className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg transition-opacity ${i === current ? "opacity-100 ring-2 ring-white" : "opacity-45 hover:opacity-80"}`}
                aria-label={`${t.photo} ${i + 1}`}
                aria-current={i === current}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}
