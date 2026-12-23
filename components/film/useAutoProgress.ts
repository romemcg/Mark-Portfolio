"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

// A pinned section that plays by itself. Scrolling adds to the clock, so a reader who scrolls gets there sooner
// (and scrolling back rewinds). Hovering, focus or the Pause button holds it; reduced motion turns the clock off.
export function useAutoProgress(ref: RefObject<HTMLElement | null>, seconds: number, onP: (p: number) => void) {
  const [paused, setPaused] = useState(false);
  const hold = useRef(false), stop = useRef(false);
  stop.current = paused;
  useEffect(() => {
    const el = ref.current!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let t = -1, shown = -1, was = 0, last = 0, raf = 0, seen = false;
    const tick = (now: number) => {
      raf = 0;
      if (!seen) return;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const goal = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      const dt = Math.min(64, now - last || 16); last = now;
      if (t < 0) t = goal; else t += goal - was;
      was = goal;
      const onStage = r.top < vh * 0.25 && r.bottom > vh * 0.75;
      if (onStage && !stop.current && !hold.current && !calm.matches) t += dt / (seconds * 1000);
      t = Math.min(1, Math.max(0, t));
      const next = shown < 0 ? t : shown + (t - shown) * (1 - Math.exp(-dt / 70));
      if (Math.abs(next - shown) > 0.00002) { shown = next; onP(shown); }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) { last = 0; raf ||= requestAnimationFrame(tick); } else { t = -1; shown = -1; }
    });
    io.observe(el);
    const on = (e: Event) => { if ((e as PointerEvent).pointerType !== "touch" && (e.target as Element).closest?.("[data-hold]")) hold.current = true; };
    const off = () => { hold.current = false; };
    el.addEventListener("pointerover", on); el.addEventListener("pointerleave", off); el.addEventListener("focusin", on); el.addEventListener("focusout", off);
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener("pointerover", on); el.removeEventListener("pointerleave", off); el.removeEventListener("focusin", on); el.removeEventListener("focusout", off); };
  }, [ref, seconds, onP]);
  return { paused, toggle: () => setPaused((v) => !v) };
}
