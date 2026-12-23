"use client";
import { useRef, useState } from "react";

/* eslint-disable @next/next/no-img-element */
// Personal photographs on a turning curve, the front one largest.
const photos = [
  ["mark-travel", "Mark travelling, in a cream hoodie"], ["mark-lounge", "Mark in a grey suit, seated with a coffee"],
  ["mark-night", "Mark in a blue T-shirt on a city evening"], ["mark-venue", "Mark standing outside a glass building"],
  ["mark-about", "Mark in a dark suit in an office"],
];
const ring = [...photos, ...photos, ...photos];
const links = [["LinkedIn", "https://www.linkedin.com/in/markgomezco"], ["GitHub", "https://github.com/romemcg"]];

export function PhotoFan() {
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLElement>(null);
  return (
    <section ref={ref} className="curve" aria-label="Photos of Mark">
      <h2 className="curve-title">Beyond <i>the work.</i></h2>
      <div className="curve-view">
        <ul className="curve-drum" data-paused={paused}>
          {ring.map(([src, alt], i) => <li key={i} style={{ ["--i" as string]: i }} aria-hidden={i >= photos.length}><img src={`/img/${src}.webp`} alt={i < photos.length ? alt : ""} loading="lazy" /></li>)}
        </ul>
      </div>
      <div className="curve-links">
        {links.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">{n}</a>)}
        <button type="button" aria-pressed={paused} onClick={() => setPaused((v) => !v)} className="text-xs text-soft underline underline-offset-4">{paused ? "Play" : "Pause"} motion</button>
      </div>
    </section>
  );
}
