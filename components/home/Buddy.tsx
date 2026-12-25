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
    if (act === "seat") {
      // rest him on top of the G of the name below, wherever the screen size puts it
      const sit = () => {
        const g = el.parentElement!.querySelectorAll<HTMLElement>(".signature em")[5];
        if (!g) return;
        const size = parseFloat(getComputedStyle(g).fontSize), box = el.parentElement!.getBoundingClientRect();
        let top = 0, left = 0;
        for (let n: HTMLElement | null = g; n && n !== el.parentElement; n = n.offsetParent as HTMLElement | null) { top += n.offsetTop; left += n.offsetLeft; }
        // the top of a capital sits about 0.31em down the letter box, his seat about 66% down the picture
        el.style.top = `${top + size * (innerWidth < 768 ? -0.19 : 0.06) - who.offsetHeight * 0.655}px`;
        el.style.left = `${Math.min(box.width - who.offsetWidth, left + g.offsetWidth * 0.55 - who.offsetWidth / 2)}px`;
      };
      const watch = new ResizeObserver(sit); watch.observe(el.parentElement!);
      document.fonts.ready.then(sit); sit();
      const seen = new IntersectionObserver(([e]) => el.classList.toggle("bd-seen", e.isIntersecting)); seen.observe(el);
      return () => { watch.disconnect(); seen.disconnect(); };
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const show = (k: number, frame: number) => {
      parts.forEach((p, i) => { p.style.opacity = i === k ? "1" : "0"; });
      // the waving sheet plays by itself, every other one follows the scroll
      if (!parts[k].classList.contains("bd-wave")) parts[k].style.backgroundPositionX = `${((frame % FRAMES) / (FRAMES - 1)) * 100}%`;
    };
    // he moves on his own clock, only while on screen, and starts his act afresh each time he comes back into view
    let raf = 0, clock = 0, before = 0;
    // out and back along his track, turning to face the way he is going (the sheets face left)
    const pace = (speed: number, room: number) => {
      const d = (clock * speed) % (2 * Math.max(1, room)), out = d < room;
      return { x: out ? d : 2 * room - d, flip: out ? -1 : 1, gone: clock * speed };
    };
    const paint = (now: number) => {
      clock += before ? Math.min(0.05, (now - before) / 1000) : 0; before = now;
      const room = el.clientWidth - who.offsetWidth, h = who.offsetHeight;
      let x = 0, y = 0, flip = 1;
      if (act === "stairs") {
        // a wave at the top, down the stairs at a walking pace, then a wave at the bottom
        const down = clamp((clock - 1.6) / Math.max(4, room / (h * 0.8)));
        const s = down * (STEPS - 1), i = Math.floor(s), hop = Math.max(0, s - i - 0.55) / 0.45;
        x = (s / (STEPS - 1)) * room;
        y = ((i + hop) / (STEPS - 1)) * (el.clientHeight - h) - Math.sin(hop * Math.PI) * 8;
        if (down === 0 || down === 1) show(0, 0); else show(1, Math.floor(clock * 11));
      } else if (act === "walk") {
        // one way, left to right, fading out at the far end and coming round again
        const lap = Math.max(1, room), d = (clock * h * 0.55) % lap;
        x = d; flip = -1; who.style.opacity = String(Math.min(1, d / 30, (lap - d) / 30)); show(0, Math.floor(clock * 11));
      } else if (act === "run") {
        const m = pace(h * 1.5, room);
        x = m.x; flip = m.flip; show(0, Math.floor(clock * 16));
      } else if (act === "sit") {
        // sits down, stays a while, stands, and round again
        const t = clock % 9;
        show(0, t < 0.8 ? 0 : t < 1.6 ? Math.floor((t - 0.8) * 7) : t < 7 ? 5 : Math.min(11, 6 + Math.floor((t - 7) * 6)));
      } else {
        x = (0.3 + 0.4 * (0.5 - 0.5 * Math.cos(clock * 0.5))) * room; show(0, Math.floor(clock * 9));
      }
      who.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scaleX(${flip})`;
      raf = requestAnimationFrame(paint);
    };
    const io = new IntersectionObserver(([e]) => {
      el.classList.toggle("bd-seen", e.isIntersecting);
      if (e.isIntersecting && !raf) { clock = 0; before = 0; raf = requestAnimationFrame(paint); }
      if (!e.isIntersecting) { cancelAnimationFrame(raf); raf = 0; }
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [act]);

  return (
    <div ref={ref} className={`bd bd-${act}`} aria-hidden>
      {act === "stairs" && Array.from({ length: STEPS }, (_, i) => <i key={i} style={{ ["--i" as string]: i }} />)}
      <span className="bd-who">
        {act === "seat"
          ? ["top", "l", "r"].map((n) => <img key={n} className={`seat-${n}`} src={`/img/buddy/seat-${n}.webp`} alt="" decoding="async" />)
          : uses[act].map((n, k) => <i key={n} className={`bd-cycle bd-${n === "wave" ? "wave" : "move"}`} style={{ opacity: k ? 0 : 1, aspectRatio: `${sheets[n]} / 440`, backgroundImage: `url(/img/buddy/${n}.webp)` }} />)}
      </span>
    </div>
  );
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
