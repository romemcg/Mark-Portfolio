"use client";
import { useEffect, useRef } from "react";

/* eslint-disable @next/next/no-img-element */
// A 3D character of me who keeps the reader company down the homepage. He only ever stands in space
// of his own (seams between sections, beside a heading), so he never sits over the writing.
type Act = "stairs" | "jump" | "run" | "walk" | "sit" | "seat";
// each move is a twelve frame sheet: [name, width of one frame at a height of 440]
const sheets = { wave: 228, stairs: 177, jump: 227, run: 216, sit: 212, walk: 212 };
type Sheet = keyof typeof sheets;
const uses: Record<Exclude<Act, "seat">, Sheet[]> = { stairs: ["wave", "stairs"], jump: ["jump"], run: ["run"], walk: ["walk"], sit: ["sit"] };
const STEPS = 6, FRAMES = 12;

export function Buddy({ act }: { act: Act }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, who = el.querySelector<HTMLElement>(".bd-who")!;
    const parts = Array.from(who.children) as HTMLElement[];
    if (act === "seat" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const show = (k: number, frame: number) => {
      parts.forEach((p, i) => { p.style.opacity = i === k ? "1" : "0"; });
      // the waving sheet plays by itself, every other one follows the scroll
      if (!parts[k].classList.contains("bd-wave")) parts[k].style.backgroundPositionX = `${((frame % FRAMES) / (FRAMES - 1)) * 100}%`;
    };
    let raf = 0, seen = false, cur = -1;
    // beside a pinned section the progress of that section drives him, elsewhere his own pass across the screen
    const pin = act === "walk" || act === "sit" ? el.closest("section") : null;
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
      let x = 0, y = 0, flip = 1;
      if (act === "stairs") {
        const s = cur * (STEPS - 1), i = Math.floor(s), f = s - i, hop = Math.max(0, f - 0.55) / 0.45;
        x = (s / (STEPS - 1)) * room;
        y = ((i + hop) / (STEPS - 1)) * (el.clientHeight - who.offsetHeight) - Math.sin(hop * Math.PI) * 8;
        if (cur < 0.04) show(0, 0); else show(1, Math.floor(s * FRAMES * 0.8));
      } else if (act === "walk") {
        x = (1 - cur) * room; show(0, Math.floor((cur * room) / 9));
      } else if (act === "run") {
        x = cur * room; flip = -1; show(0, Math.floor(x / 14));
      } else if (act === "sit") {
        // he walks up, sits down as the quotes begin, and stays
        show(0, Math.min(5, Math.floor(cur * 40)));
      } else {
        x = (0.08 + cur * 0.84) * room; show(0, Math.floor(clamp(cur * 1.15 - 0.07) * (FRAMES - 1)));
      }
      who.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scaleX(${flip})`;
      raf = seen && cur !== t ? requestAnimationFrame(paint) : 0;
    };
    const wake = () => { if (seen && !raf) raf = requestAnimationFrame(paint); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; el.classList.toggle("bd-seen", seen); wake(); }, { rootMargin: "20% 0px" });
    io.observe(el);
    window.addEventListener("scroll", wake, { passive: true }); window.addEventListener("resize", wake);
    paint();
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("scroll", wake); window.removeEventListener("resize", wake); };
  }, [act]);

  return (
    <div ref={ref} className={`bd bd-${act}`} aria-hidden>
      {act === "stairs" && Array.from({ length: STEPS }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}
      <span className="bd-who">
        {act === "seat"
          ? <img src="/img/buddy/seat.webp" alt="" loading="lazy" decoding="async" />
          : uses[act].map((n, k) => <i key={n} className={`bd-cycle bd-${n === "wave" ? "wave" : "move"}`} style={{ opacity: k ? 0 : 1, aspectRatio: `${sheets[n]} / 440`, backgroundImage: `url(/img/buddy/${n}.webp)` }} />)}
      </span>
    </div>
  );
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
