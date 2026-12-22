"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { scrollBehavior } from "@/lib/motion";

/** Swipeable photo strip with arrows and dots; the arrows wrap around at either end. */
export function PhotoCarousel({
  images,
  title,
  t,
}: {
  images: string[];
  title: string;
  t: { prev: string; next: string; photo: string };
}) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const go = (i: number) => {
    const el = strip.current;
    if (!el) return;
    const n = (i + images.length) % images.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: scrollBehavior() });
  };

  return (
    <div className="photo-edge relative aspect-[4/3] overflow-hidden rounded-3xl bg-subtle lg:aspect-[5/6]">
      <div
        ref={strip}
        className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {images.map((src, i) => (
          <div key={src} className="relative size-full shrink-0 snap-center">
            <Image
              src={src}
              alt={i === 0 ? title : `${t.photo} ${i + 1}`}
              fill
              priority={i === 0}
              sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <>
          {(
            [
              ["left-3", -1, t.prev, ChevronLeft],
              ["right-3", 1, t.next, ChevronRight],
            ] as const
          ).map(([side, step, label, Icon]) => (
            <button
              key={side}
              type="button"
              onClick={() => go(index + step)}
              aria-label={label}
              className={`absolute ${side} top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-float press hover:bg-white sm:grid`}
            >
              <Icon className="size-[18px] [--icon-stroke:2px]" />
            </button>
          ))}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
            {images.map((src, i) => (
              <span
                key={src}
                className={`h-1.5 rounded-full bg-white shadow-raise transition-[width,opacity] ${i === index ? "w-4" : "w-1.5 opacity-60"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
