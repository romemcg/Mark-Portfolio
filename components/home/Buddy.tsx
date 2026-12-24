"use client";
import { useEffect, useRef } from "react";

/* eslint-disable @next/next/no-img-element */
// A 3D character of me who keeps the reader company down the homepage. He only ever stands in space
// of his own (seams between sections, beside a heading), so he never sits over the writing.
type Act = "stairs" | "jump" | "run" | "walk" | "sit" | "seat";
const frames: Record<Act, string[]> = {
  stairs: ["wave", "walk"], jump: ["jump"], run: ["run1", "run2"], walk: ["walk"], sit: ["sit"], seat: ["seat"],
};
const STEPS = 6;
// the walk is a twelve frame cycle held on one sheet
const CYCLE = 12;

export function Buddy({ act }: { act: Act }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, who = el.querySelector<HTMLElement>(".bd-who")!;
    const imgs = Array.from(who.children) as HTMLElement[];
    if (act === "sit" || act === "seat" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, seen = false, cur = -1;
    // beside a pinned section the progress of that section drives him, elsewhere his own pass across the screen
    const pin = act === "walk" ? el.closest("section") : null;
    const target = () => {
      const vh = window.innerHeight;
      if (pin && pin.offsetHeight > vh * 1.4) return clamp(-pin.getBoundingClientRect().top / (pin.offsetHeight - vh));
      const r = el.getBoundingClientRect();
      return clamp(((vh - r.top) / (vh + r.height) - 0.16) / 0.62);
    };
    const paint = () => {
      const t = target();
      cur = cur < 0 ? t : cur + (t - cur) * 0.14;
      if (Math.abs(t - cur) < 0.001) cur = t;
      const room = el.clientWidth - who.offsetWidth;
      let x = 0, y = 0, frame = 0, flip = 1, stride = 0;
      if (act === "stairs") {
        const s = cur * (STEPS - 1), i = Math.floor(s), f = s - i;
        x = (s / (STEPS - 1)) * room;
        // a small hop off each tread
        y = ((i + Math.max(0, f - 0.55) / 0.45) / (STEPS - 1)) * (el.clientHeight - who.offsetHeight) - Math.sin(Math.max(0, f - 0.55) / 0.45 * Math.PI) * 10;
        frame = cur < 0.04 ? 0 : 1; stride = Math.floor((cur * room) / 11); flip = cur < 0.04 ? 1 : -1;
      } else if (act === "walk") {
        x = (1 - cur) * room; stride = Math.floor((cur * room) / 9);
      } else if (act === "run") {
        x = cur * room; const n = Math.floor(x / 56); frame = n % 2; flip = frame ? -1 : 1; y = -Math.abs(Math.sin(x / 56 * Math.PI)) * 9;
      } else {
        x = (0.08 + cur * 0.84) * room; y = -Math.sin(cur * Math.PI) * (el.clientHeight - who.offsetHeight);
      }
      who.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scaleX(${flip})`;
      imgs.forEach((im, k) => { im.style.opacity = k === frame ? "1" : "0"; if (im.className === "bd-cycle") im.style.backgroundPositionX = `${((stride % CYCLE) / (CYCLE - 1)) * 100}%`; });
      raf = seen && cur !== t ? requestAnimationFrame(paint) : 0;
    };
    const wake = () => { if (seen && !raf) raf = requestAnimationFrame(paint); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { rootMargin: "20% 0px" });
    io.observe(el);
    window.addEventListener("scroll", wake, { passive: true }); window.addEventListener("resize", wake);
    paint();
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("scroll", wake); window.removeEventListener("resize", wake); };
  }, [act]);

  return (
    <div ref={ref} className={`bd bd-${act}`} aria-hidden>
      {act === "stairs" && Array.from({ length: STEPS }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}
      <span className="bd-who">{frames[act].map((f, k) => f === "walk"
        ? <i key={f} className="bd-cycle" style={{ opacity: k ? 0 : 1 }} />
        : <img key={f} src={`/img/buddy/${f}.webp`} alt="" loading="lazy" decoding="async" style={{ opacity: k ? 0 : 1 }} />)}</span>
    </div>
  );
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
