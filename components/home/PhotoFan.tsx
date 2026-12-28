"use client";
import { useEffect, useRef, useState } from "react";
import { photos } from "@/content/photos";

/* eslint-disable @next/next/no-img-element */
// Different sides of me on a turning curve. It only moves and responds to hover; nothing opens.
const ring = [...photos, ...photos, ...photos];
const links = [["LinkedIn", "https://www.linkedin.com/in/markgomezco"], ["GitHub", "https://github.com/romemcg"]];

export function PhotoFan() {
  const [paused, setPaused] = useState(false);
  // Touch has no hover: pressing a photo lifts it and holds the curve, letting go releases it.
  const [held, setHeld] = useState(-1);
  const release = () => setHeld(-1);
  const drum = useRef<HTMLUListElement>(null), stop = useRef(false), over = useRef(false);
  stop.current = paused || held >= 0;
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let angle = 0, last = 0, raf = 0;
    const turn = (now: number) => {
      const el = drum.current!, dt = last ? Math.min(100, now - last) : 0; last = now;
      if (!stop.current && !over.current) angle = (angle + dt * 0.006) % 360;
      el.style.transform = `translateZ(calc(var(--w) * -2.6)) rotateY(${-angle}deg)`;
      raf = requestAnimationFrame(turn);
    };
    raf = requestAnimationFrame(turn);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <section className="curve" aria-label="Photos of Mark">
      <h2 className="curve-title">Beyond <i>the work.</i></h2>
      <div className="curve-view" onPointerEnter={(e) => { over.current = e.pointerType === "mouse"; }} onPointerLeave={() => { over.current = false; }}>
        <ul ref={drum} className="curve-drum">
          {ring.map((x, i) => (
            <li key={i} style={{ ["--i" as string]: i }} aria-hidden={i >= photos.length}
              data-held={held === i} onPointerDown={(e) => { if (e.pointerType !== "mouse") setHeld(i); }} onPointerUp={release} onPointerCancel={release} onPointerLeave={release} onContextMenu={(e) => e.preventDefault()}>
              <img src={`/img/${x.id}.webp`} alt={i < photos.length ? x.alt : ""} style={{ objectPosition: x.focal, objectFit: x.fit }} loading="lazy" />
            </li>
          ))}
        </ul>
      </div>
      <div className="curve-links">
        {links.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">{n}</a>)}
        <button type="button" aria-pressed={paused} onClick={() => setPaused((v) => !v)} className="text-xs text-soft underline underline-offset-4">{paused ? "Play" : "Pause"} motion</button>
      </div>
    </section>
  );
}
