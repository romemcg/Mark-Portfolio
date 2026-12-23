"use client";
import { useEffect, useRef } from "react";
import { useStory } from "./useStory";

// Personal photographs on a shallow curve: the middle one faces the reader, the outer ones turn away.
const photos = [
  { src: "/img/mark-travel.webp", alt: "Mark travelling, in a cream hoodie" },
  { src: "/img/mark-lounge.webp", alt: "Mark in a grey suit, seated with a coffee", pos: "50% 30%" },
  { src: "/img/mark-night.webp", alt: "Mark in a blue T-shirt on a city evening" },
  { src: "/img/mark-venue.webp", alt: "Mark standing outside a glass building", pos: "50% 75%" },
  { src: "/img/mark-about.webp", alt: "Mark in a dark suit in an office" },
];
const links = [["LinkedIn", "https://www.linkedin.com/in/markgomezco"], ["GitHub", "https://github.com/romemcg"]];

export function PhotoFan() {
  const fan = useStory();
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = list.current!, items = Array.from(el.children) as HTMLElement[];
    if (!fan) { items.forEach((li) => li.removeAttribute("style")); return; }
    const update = () => {
      const r = el.getBoundingClientRect();
      // -0.5..0.5 as the row crosses the screen: a small, reversible turn of the whole curve
      const phase = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height))) - 0.5;
      items.forEach((li, i) => {
        const d = i - (items.length - 1) / 2 + phase;
        const k = Math.min(1, Math.abs(d) / 2);
        li.style.transform = `translateZ(${-24 * k}px) translateY(${k * k * 26}px) rotateY(${-d * 9}deg) scale(${1.1 - k * 0.22})`;
        li.style.zIndex = String(10 - Math.round(Math.abs(d) * 2));
      });
    };
    window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update); update();
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [fan]);

  return (
    <section className="wrap sec text-center" aria-label="Photos of Mark">
      <h2 className="display sec-title mx-auto">Beyond the work.</h2>
      <ul ref={list} className={fan ? "fan" : "mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3"}>
        {photos.map((p) => (
          <li key={p.src}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={p.alt} loading="lazy" decoding="async" className="aspect-[3/4] w-full rounded-2xl object-cover shadow-xl" style={{ objectPosition: p.pos }} />
          </li>
        ))}
      </ul>
      <div className="mt-8 flex justify-center gap-3">
        {links.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">{n}</a>)}
      </div>
    </section>
  );
}
