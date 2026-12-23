"use client";
import { useEffect, useRef, useState } from "react";

// Employers as a rotating typographic ring: depth sets size and opacity, scrolling adds to the turn.
const places = [
  { id: "samsung", name: "Samsung", url: "https://www.samsungsem.com", role: "Electro-Mechanics, 2020 to 2023" },
  { id: "disruptx", name: "Disrupt-X", url: "https://www.disrupt-x.io", role: "Product Manager, 2023 to 2024" },
  { id: "aldar", name: "Aldar", url: "https://www.aldar.com", role: "Smart City Lead, 2024 to 2025" },
  { id: "terminus", name: "Terminus", url: "https://www.terminusgroup.com", role: "AIoT Platforms, 2025 to 2026" },
];

export function CompanyRing() {
  const ring = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const held = useRef(false);
  held.current = paused;
  useEffect(() => {
    const el = ring.current!, items = Array.from(el.children) as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, turn = Math.PI / 2, seen = true;
    const draw = (t: number) => {
      if (last && !held.current && !reduce && !el.matches(":hover") && !el.contains(document.activeElement)) turn += (t - last) / 5200;
      last = t;
      const w = el.clientWidth, rx = w * (w < 700 ? 0.3 : 0.36), ry = w < 700 ? 92 : 128;
      items.forEach((a, i) => {
        const th = turn + window.scrollY * 0.0016 + (i / items.length) * Math.PI * 2, d = (Math.sin(th) + 1) / 2;
        a.style.transform = `translate(-50%,-50%) translate3d(${Math.cos(th) * rx}px, ${Math.sin(th) * ry}px, 0) rotateY(${Math.cos(th) * -28}deg) scale(${0.36 + d * 0.64})`;
        a.style.opacity = String(0.22 + d * 0.78);
        a.style.zIndex = String(Math.round(d * 10));
      });
      raf = seen && !reduce ? requestAnimationFrame(draw) : 0;
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = 0; raf = requestAnimationFrame(draw); } });
    io.observe(el); raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return (
    <section className="ring-stage" aria-label="Where I have worked">
      <p className="ring-label">Factory floor <i>to smart city.</i></p>
      <div ref={ring} className="coring">
        {places.map((p, i) => (
          <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className={`ring-item ${i % 2 ? "ring-serif" : ""}`}>
            <span>{p.name}</span><small>{p.role}</small>
          </a>
        ))}
      </div>
      <div className="ring-logos">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {places.map((p) => <img key={p.id} src={`/logos/${p.id}-light.png`} alt="" className={`ring-logo ring-logo-${p.id}`} />)}
      </div>
      <button type="button" aria-pressed={paused} onClick={() => setPaused((v) => !v)} className="ring-pause">{paused ? "Play" : "Pause"} motion</button>
    </section>
  );
}
