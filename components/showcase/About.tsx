"use client";
import { useEffect, useRef, useState } from "react";
import { recommendations } from "@/content/data";

/* eslint-disable @next/next/no-img-element */
const shots = [
  { n: "mark-about", a: "Mark in a dark suit in an office", s: { left: "5%", top: "14%" }, r: -7, v: 0.18 },
  { n: "mark-travel", a: "Mark travelling, in a cream hoodie", s: { right: "6%", top: "11%" }, r: 6, v: 0.32 },
  { n: "mark-night", a: "Mark in a blue T-shirt on a city evening", s: { left: "9%", bottom: "6%" }, r: 5, v: 0.28 },
  { n: "mark-lounge", a: "Mark in a grey suit with a coffee", s: { right: "8%", bottom: "8%" }, r: -5, v: 0.14 },
];

export function DriftPhotos() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const imgs = Array.from(ref.current!.children) as HTMLElement[]; let raf = 0;
    const paint = () => { raf = 0; imgs.forEach((e, i) => e.style.setProperty("--y", `${-scrollY * shots[i].v}px`)); };
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener("scroll", ask, { passive: true });
    return () => { removeEventListener("scroll", ask); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={ref}>
      {shots.map((p) => <img key={p.n} src={`/img/${p.n}.webp`} alt={p.a} className="ab-float" style={{ ...p.s, ["--r" as string]: `${p.r}deg` }} />)}
    </div>
  );
}

export function VoicePlayer() {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(true);
  const [hold, setHold] = useState(false);
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlay(false); }, []);
  useEffect(() => {
    if (!play || hold) return;
    const t = setTimeout(() => setI((n) => (n + 1) % recommendations.length), 3500 + recommendations[i].quote.length * 18);
    return () => clearTimeout(t);
  }, [i, play, hold]);
  const r = recommendations[i];
  return (
    <section id="recommendations" className="vp smoke scroll-mt-24" onPointerEnter={(e) => e.pointerType === "mouse" && setHold(true)} onPointerLeave={() => setHold(false)}>
      <h2 className="display">What people say.</h2>
      <p className="text-soft">All {recommendations.length}, as written on LinkedIn.</p>
      <figure>
        <blockquote key={i}>{r.quote}</blockquote>
        <figcaption><b>{r.name}</b><span>{[r.role, r.org].filter(Boolean).join(", ")}</span></figcaption>
      </figure>
      <div className="vp-faces">
        {recommendations.map((x, k) => (
          <button type="button" key={x.name} aria-label={x.name} aria-pressed={k === i} onClick={() => { setI(k); setPlay(false); }}>
            {x.photo ? <img src={x.photo} alt="" loading="lazy" /> : x.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
          </button>
        ))}
        <button type="button" className="vp-pause" onClick={() => setPlay((v) => !v)}>{play ? "Pause" : "Play"}</button>
      </div>
    </section>
  );
}
