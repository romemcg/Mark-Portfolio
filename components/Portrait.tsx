"use client";
import Image from "next/image";
import { useRef } from "react";

// The living portrait: floating, orbiting gradient ring, breathing halos, and a tilt that follows hover or touch.
export function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--tx", String(Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))));
    el.style.setProperty("--ty", String(Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))));
  };
  const rest = () => { ref.current?.style.setProperty("--tx", "0"); ref.current?.style.setProperty("--ty", "0"); };
  return (
    <div ref={ref} className="portrait" onPointerMove={move} onPointerDown={move} onPointerLeave={rest} onPointerCancel={rest}>
      <div className="portrait-float">
        <div className="portrait-tilt">
          <span aria-hidden className="portrait-aura" />
          <span aria-hidden className="portrait-halo" /><span aria-hidden className="portrait-halo late" />
          <span aria-hidden className="portrait-ring" />
          <span aria-hidden className="portrait-orbit"><i /></span>
          <div className="portrait-face"><Image src="/img/mark.webp" alt="Portrait of Mark Gomez" width={600} height={600} priority className="h-full w-full object-cover object-[50%_15%]" /></div>
        </div>
      </div>
    </div>
  );
}
