"use client";
import { useEffect, useRef, useState } from "react";
import { welcome, useWelcomePlaying } from "@/lib/welcome";
import { createPortal } from "react-dom";

// Decorative only: a curved wall of project screens behind a cutout portrait, with a short skippable ring intro.
const N = 21;
const src = (i: number) => `/img/gallery/${i % N}.webp`;
const COLS = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];
const place = (a: number, r: number) => `translate(-50%,-50%) rotateY(${-a}deg) translateZ(-1100px) translateY(${(r - 1) * 184}px)`;

// Camera follows the mouse or a sideways drag, and drifts gently on its own when idle.
function useCamera() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let target = 0, x = 0, last = -1e9, raf = 0, seen = true;
    // The wall never stops: each column travels round the arc and wraps at the off-screen edge.
    const tiles = Array.from(el.querySelectorAll<HTMLElement>(".stage-tile"));
    const span = COLS.length * 15;
    const move = (e: PointerEvent) => { target = (e.clientX / innerWidth) * 2 - 1; last = performance.now(); };
    const tick = (t: number) => {
      const want = t - last < 2500 ? target : Math.sin(t / 1900) * 0.7;
      x += (want - x) * 0.06;
      el.style.setProperty("--cam", x.toFixed(4));
      for (const tile of tiles) {
        const a = ((Number(tile.dataset.c) * 15 + t * 0.004 + span / 2) % span) - span / 2;
        tile.style.transform = place(a, Number(tile.dataset.r));
      }
      raf = seen ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(tick); });
    io.observe(el);
    addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("pointermove", move); };
  }, []);
  return ref;
}

export function GalleryStage() {
  const ref = useCamera();
  return (
    <div ref={ref} className="stage-view" aria-hidden>
      <div className="stage-cam">
        <div className="stage-wall">
          {COLS.map((c, x) => [0, 1, 2].map((r) => (
            <img key={`${c}.${r}`} src={src(x * 3 + r + x)} alt="" className="stage-tile" data-c={c} data-r={r} style={{ transform: place(c * 15, r) }} />
          )))}
        </div>
      </div>
      <div className="stage-floor" />
      <img src="/img/mark-cutout.webp" alt="" className="stage-me" />
    </div>
  );
}

export function RingIntro() {
  const [on, setOn] = useState(false);
  const playing = useWelcomePlaying();
  const [heard, setHeard] = useState(false);
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try { if (sessionStorage.getItem("intro")) return; } catch {}
    if (window.matchMedia("(max-width: 767px)").matches) return; // phones get the video introduction
    setOn(true);
    welcome.start().then((ok) => setBlocked(!ok)); // sound needs a tap on most browsers; then the button below shows
  }, []);
  useEffect(() => { if (playing) setHeard(true); else if (heard) { try { sessionStorage.setItem("intro", "1"); } catch {} setOn(false); window.dispatchEvent(new Event("intro-done")); } }, [playing, heard]);
  useEffect(() => {
    if (!on) return;
    const done = () => { try { sessionStorage.setItem("intro", "1"); } catch {} setOn(false); window.dispatchEvent(new Event("intro-done")); };
    const t = setTimeout(() => { if (!playing) done(); }, blocked ? 9000 : 3400);
    const key = (e: KeyboardEvent) => e.key === "Escape" && done();
    addEventListener("keydown", key);
    return () => { clearTimeout(t); removeEventListener("keydown", key); };
  }, [on, blocked, playing]);
  if (!on) return null;
  // Portal to body so the overlay sits above the nav and the mobile action bar.
  return createPortal(
    <div className={`intro${blocked || playing ? " hold" : ""}`}>
      <div className="intro-ring" aria-hidden>
        {[{ n: 18, r: 34 }, { n: 24, r: 46 }].map((ring, k) => (
          <div key={k} className={`intro-spin intro-spin-${k}`}>
            {Array.from({ length: ring.n }, (_, i) => (
              <img key={i} src={src(i + k * 7)} alt="" style={{ width: `${(ring.r * 6) / ring.n}vmin`, transform: `translate(-50%,-50%) rotate(${(360 / ring.n) * i}deg) translateY(-${ring.r}vmin)` }} />
            ))}
          </div>
        ))}
      </div>
      <p className="intro-text display">Hi, I&apos;m Mark.<span>Product, built end to end.</span></p>
      {!playing && <button className="intro-sound" onClick={() => welcome.start()}>Play welcome with sound</button>}
      <button className="intro-skip" onClick={() => { try { sessionStorage.setItem("intro", "1"); } catch {} setOn(false); window.dispatchEvent(new Event("intro-done")); }}>Skip intro</button>
    </div>,
    document.body
  );
}
