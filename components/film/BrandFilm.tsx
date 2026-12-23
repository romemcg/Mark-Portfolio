"use client";
import { useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";

// Personal brand film. Set SRC once the footage exists (public/video/brand.mp4). Until then a plain slate is shown.
const SRC: string | null = null;

export function BrandFilm() {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "pass");
  return (
    <section ref={ref} className="brand night" aria-label="Brand film">
      <div className="brand-frame">
        {SRC
          ? <video src={SRC} poster="/img/mark-venue.webp" controls playsInline preload="none" />
          // eslint-disable-next-line @next/next/no-img-element
          : <><img src="/img/mark-venue.webp" alt="" loading="lazy" /><p><b>Brand film</b>Footage to come</p></>}
      </div>
    </section>
  );
}
