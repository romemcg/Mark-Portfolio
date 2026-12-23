"use client";
import { useEffect, type RefObject } from "react";

// Writes --p (0..1) as the reader scrolls through an element. Native scrolling is never intercepted.
// "pin": progress through a tall section with a sticky child. "pass": progress as it crosses the screen.
export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: "pin" | "pass" = "pin", onProgress?: (p: number) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, seen = false, cur = -1;
    const target = () => {
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const p = mode === "pin" ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
      return Math.min(1, Math.max(0, p));
    };
    // a short ease toward the scroll position keeps wheel steps from reading as jumps
    const tick = () => {
      const t = target();
      cur = cur < 0 ? t : cur + (t - cur) * 0.18;
      if (Math.abs(t - cur) < 0.0005) cur = t;
      el.style.setProperty("--p", cur.toFixed(4));
      onProgress?.(cur);
      raf = seen && cur !== t ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (seen && !raf) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else { cur = target(); el.style.setProperty("--p", cur.toFixed(4)); onProgress?.(cur); } }, { rootMargin: "10% 0px" });
    io.observe(el);
    window.addEventListener("scroll", wake, { passive: true }); window.addEventListener("resize", wake);
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("scroll", wake); window.removeEventListener("resize", wake); };
  }, [ref, mode, onProgress]);
}
