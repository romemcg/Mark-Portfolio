"use client";
import { useEffect } from "react";

// One delegated listener feeds the cursor position to whichever .card is hovered.
export function Spotlight() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tilted: HTMLElement | null = null;
    const reset = () => { tilted?.style.removeProperty("--rx"); tilted?.style.removeProperty("--ry"); tilted = null; };
    const move = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".card") ?? null;
      if (el !== tilted) reset();
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty("--px", `${x}px`);
      el.style.setProperty("--py", `${y}px`);
      // Only compact cards tilt; big panels with sliders, canvases or forms stay still.
      if (still || r.width > 640 || r.height > 640 || el.querySelector("canvas, input, textarea, select")) return;
      tilted = el;
      el.style.setProperty("--rx", `${((0.5 - y / r.height) * 7).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((x / r.width - 0.5) * 7).toFixed(2)}deg`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => { document.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", reset); reset(); };
  }, []);
  return null;
}
