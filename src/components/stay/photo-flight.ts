/**
 * A photo growing out of its tile into the full-screen viewer, and shrinking back.
 *
 * This is a layout ("FLIP") animation done by hand. A copy of the photo is placed where it ends up
 * large, then drawn back into the tile's position: scaled evenly (never squashed) and cropped with
 * `clip-path` to the tile's shape and corners. Animating to "no transform, no crop" makes it grow;
 * the reverse makes it shrink. Only `transform` and `clip-path` change, so it stays smooth.
 *
 * Motion's `layoutId` does the same measuring, but scales the box unevenly when a cropped tile
 * becomes an uncropped photo, which squashes the picture mid-flight.
 */

type Box = { left: number; top: number; width: number; height: number };

/** iOS-like curve: a quick start that settles gently (same as the phone sheets). */
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
export const OPEN_MS = 450;
/** Going back is a little quicker: the guest has already decided. */
export const CLOSE_MS = 360;

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Width ÷ height of a loaded image, or null while it hasn't loaded. */
export function aspectOf(img: HTMLImageElement | null | undefined) {
  return img && img.naturalWidth > 0 ? img.naturalWidth / img.naturalHeight : null;
}

/** Where an `object-contain` image actually draws its picture, inside its padding. */
export function containedBox(img: HTMLImageElement, aspect: number): Box {
  const r = img.getBoundingClientRect();
  const s = getComputedStyle(img);
  const left = r.left + parseFloat(s.paddingLeft);
  const top = r.top + parseFloat(s.paddingTop);
  const w = r.width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
  const h = r.height - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
  const width = Math.min(w, h * aspect);
  const height = width / aspect;
  return { left: left + (w - width) / 2, top: top + (h - height) / 2, width, height };
}

/** The element's corner radii, clockwise from top-left. */
export function cornersOf(el: Element) {
  const s = getComputedStyle(el);
  return [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map(
    (v) => parseFloat(v) || 0,
  );
}

/** True when at least part of the element is on screen. */
export function onScreen(el: Element) {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
}

/**
 * Flies a copy of `src` between a tile (`small`, with its corner radii) and the photo's place in the
 * viewer (`large`). Returns the animation and a `remove` for the copy, which the caller keeps on
 * screen until the real photo underneath is ready.
 */
export function flyPhoto({
  src,
  small,
  corners,
  large,
  direction,
}: {
  src: string;
  small: Box;
  corners: number[];
  large: Box;
  direction: "open" | "close";
}) {
  // Scale that makes the large photo just cover the tile, as `object-cover` does there.
  const s = Math.max(small.width / large.width, small.height / large.height);
  // The part of the large photo the tile shows, centred, in the copy's own (unscaled) pixels.
  const cropW = small.width / s;
  const cropH = small.height / s;
  const insetX = (large.width - cropW) / 2;
  const insetY = (large.height - cropH) / 2;
  const tx = small.left - large.left - insetX * s;
  const ty = small.top - large.top - insetY * s;
  const round = corners.map((r) => `${r / s}px`).join(" ");

  const asTile = {
    transform: `translate(${tx}px, ${ty}px) scale(${s})`,
    clipPath: `inset(${insetY}px ${insetX}px ${insetY}px ${insetX}px round ${round})`,
  };
  const asPhoto = {
    transform: "translate(0px, 0px) scale(1)",
    clipPath: "inset(0px 0px 0px 0px round 0px 0px 0px 0px)",
  };

  const copy = document.createElement("img");
  copy.src = src;
  copy.alt = "";
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, {
    position: "fixed",
    left: `${large.left}px`,
    top: `${large.top}px`,
    width: `${large.width}px`,
    height: `${large.height}px`,
    objectFit: "cover",
    transformOrigin: "0 0",
    zIndex: "61", // above the viewer's backdrop and controls (z-60)
    pointerEvents: "none",
    willChange: "transform, clip-path",
  });
  document.body.appendChild(copy);

  const animation = copy.animate(direction === "open" ? [asTile, asPhoto] : [asPhoto, asTile], {
    duration: direction === "open" ? OPEN_MS : CLOSE_MS,
    easing: EASE,
    fill: "forwards",
  });
  return { animation, remove: () => copy.remove() };
}
