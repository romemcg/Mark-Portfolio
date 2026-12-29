"use client";
import { useEffect, useRef, useState } from "react";

// The four employers set letter by letter around a drum. It turns on its own and faster while the page scrolls.
const places = [
  { name: "SAMSUNG", context: "Electronic components, from concept to mass production", logo: "samsung-light", serif: false, url: "https://www.samsungsem.com", line: "Samsung Electro-Mechanics, Jul 2020 to Feb 2023" },
  { name: "Disrupt-X", context: "IoT platforms for smart city and enterprise clients", logo: "disruptx-light", serif: true, url: "https://www.disrupt-x.io", line: "Disrupt-X, Product Manager, Mar 2023 to Oct 2024" },
  { name: "ALDAR", context: "Smart community technology, from vision to daily operations", logo: "aldar-light", serif: false, url: "https://www.aldar.com", line: "Aldar Properties, Smart City Lead, Oct 2024 to Oct 2025" },
  { name: "Terminus Group", context: "AIoT and smart city solutions, from the vendor side", logo: "terminus-light", serif: true, url: "https://www.terminusgroup.com", line: "Terminus Group, AIoT platforms, Oct 2025 to Nov 2026" },
];
// two drums turning against each other, two employers on each, so no name is ever shown twice
const rows = [[0, 2], [1, 3]].map((ids) => ids.flatMap((c) => [...[...places[c].name].map((ch) => ({ ch, serif: places[c].serif, star: false })), { ch: "✦", serif: false, star: true }]));

export function CompanyDrum() {
  const stage = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const held = useRef(false);
  held.current = paused;
  useEffect(() => {
    const drums = Array.from(stage.current!.querySelectorAll<HTMLElement>(".drum"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = drums.map(() => ({ angles: [] as number[], radius: 0 }));
    let raf = 0, last = 0, turn = -20, lastY = window.scrollY, boost = 0, seen = false;
    const layout = () => drums.forEach((el, r) => {
      const spans = Array.from(el.children) as HTMLElement[];
      const widths = spans.map((s) => s.offsetWidth);
      const text = widths.reduce((a, b) => a + b, 0);
      // a wider drum than the words need keeps each name readable; the spare arc goes around the stars
      const radius = Math.max(text / (Math.PI * 2), window.innerWidth * (window.innerWidth < 700 ? 0.6 : 0.5));
      const length = radius * Math.PI * 2, stars = spans.filter((s) => s.dataset.star).length, gap = (length - text) / (stars * 2);
      let x = 0;
      state[r] = { radius, angles: spans.map((s, i) => { if (s.dataset.star) x += gap; const a = ((x + widths[i] / 2) / length) * 360; x += widths[i] + (s.dataset.star ? gap : 0); return a; }) };
      spans.forEach((s, i) => { s.style.transform = `translate(-50%,-50%) rotateY(${state[r].angles[i]}deg) translateZ(${radius}px)`; });
    });
    const paint = () => drums.forEach((el, r) => {
      const { angles, radius } = state[r], t = r ? -turn - 70 : turn;
      el.style.transform = `translateZ(${-radius}px) rotateX(-3deg) rotateZ(-1deg) rotateY(${t}deg)`;
      (Array.from(el.children) as HTMLElement[]).forEach((s, i) => {
        const face = Math.cos(((angles[i] + t) * Math.PI) / 180);
        s.style.opacity = String(face > 0 ? 0.3 + face * 0.7 : 0);
      });
    });
    const redo = () => { layout(); paint(); };
    const loop = (now: number) => {
      const y = window.scrollY;
      boost = boost * 0.9 + (y - lastY) * 0.015; lastY = y;
      if (last && !held.current) turn -= Math.min(64, now - last) * 0.008 + boost * 0.6;
      last = now; paint();
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && !reduce) { last = 0; lastY = window.scrollY; raf = requestAnimationFrame(loop); } });
    io.observe(stage.current!);
    document.fonts.ready.then(redo); window.addEventListener("resize", redo); redo();
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("resize", redo); };
  }, []);
  return (
    <section ref={stage} className="drum-stage night" aria-label="Where I have worked">
      {rows.map((letters, r) => (
        <div key={r} className="drum-view" aria-hidden>
          <div className="drum">
            {letters.map((l, i) => <span key={i} data-star={l.star || undefined} className={l.star ? "drum-star" : l.serif ? "drum-serif" : "drum-sans"}>{l.ch}</span>)}
          </div>
        </div>
      ))}
      <ul className="drum-caption">{places.map((p) => <li key={p.name}><a href={p.url} target="_blank" rel="noopener noreferrer"><img src={`/logos/${p.logo}.png`} alt="" className="mono-logo" /><b>{p.line} ↗</b><span>{p.context}</span></a></li>)}</ul>
      <button type="button" aria-pressed={paused} onClick={() => setPaused((v) => !v)} className="drum-pause">{paused ? "Play" : "Pause"} motion</button>
    </section>
  );
}
