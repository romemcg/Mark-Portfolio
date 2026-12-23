"use client";
import { useState } from "react";

// Five path-traced renders (Blender Cycles), one per layer, bottom to top.
// All share one camera and crop, so the slabs line up when stacked.
const ASPECT = 1.262; // width / height of one render
const SRC = ["/stack/l1.webp", "/stack/l2.webp", "/stack/l3.webp", "/stack/l4.webp", "/stack/l5.webp"];
const ALT = [
  "Plant room with a chiller, pump set, electrical panels and storage tanks",
  "Gateway mast with sector antennas and dishes, linked to solar field sensor nodes",
  "Server hall with racks, cable tray and cooling unit",
  "Four glass towers with a data graph and live reading tags above them",
  "Control room with a video wall and three operator desks",
];

export default function StackImages({ on, open, onPick, onHover, part }: { part: "main" | "mini"; on: number; open: number; onPick: (i: number) => void; onHover: () => void }) {
  const [hov, setHov] = useState(-1);
  const n = SRC.length;
  const g = 0.24 + 0.2 * open;          // vertical step between layers, as a fraction of one render's height
  const total = 1 + (n - 1) * g;
  if (part === "main") return (
    <div className="relative mx-auto w-full max-w-[680px]" style={{ aspectRatio: `${ASPECT}` }} aria-live="polite">
      {SRC.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt={on === i ? ALT[i] : ""} aria-hidden={on !== i} loading="lazy" draggable={false} className="absolute inset-0 h-full w-full select-none object-contain transition-all duration-500"
          style={{ opacity: on === i ? 1 : 0, transform: on === i ? "none" : "translateY(3%) scale(.97)" }} />
      ))}
    </div>
  );
  return (
    // the outer box keeps the fully opened height, so pulling the layers apart never moves the page
    <div className="mx-auto flex w-full max-w-[260px] items-center" style={{ aspectRatio: `${ASPECT} / ${1 + (n - 1) * 0.44}` }}>
    <div className="relative w-full" style={{ aspectRatio: `${ASPECT} / ${total}` }}>
      {SRC.map((src, i) => {
        const lift = on === i ? -3 : hov === i ? -1.5 : 0;
        return (
          <div key={src} className="absolute left-0 w-full" style={{ top: `${((n - 1 - i) * g / total) * 100}%`, height: `${100 / total}%`, zIndex: i }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={ALT[i]} loading="lazy" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain transition-[opacity,transform,filter] duration-500"
              style={{ opacity: on === i ? 1 : 0.55, transform: `translateY(${lift}%)`, filter: on === i ? "none" : "saturate(.8)" }} />
            <button type="button" aria-label={`Select layer ${i + 1}`} onClick={() => onPick(i)}
              onMouseEnter={() => { setHov(i); onHover(); }} onMouseLeave={() => setHov(-1)} onFocus={() => setHov(i)} onBlur={() => setHov(-1)}
              className="absolute left-[6%] top-[38%] h-[56%] w-[88%] rounded-lg bg-transparent outline-none focus-visible:ring-2 focus-visible:ring-accent" />
          </div>
        );
      })}
    </div>
    </div>
  );
}
