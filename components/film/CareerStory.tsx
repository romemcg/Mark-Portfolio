"use client";
import { useEffect, useRef } from "react";
import { roles } from "@/content/data";
import { cue } from "@/lib/audio";
import Link from "next/link";

/* eslint-disable @next/next/no-img-element */
// The career as chapters that stack: each one slides over the last, which sinks back.
// Aldar and Terminus read as one continuous stretch of smart city work: client side, then vendor side.
const chapters = [
  { id: "samsung", year: "2020", turn: "Where I learned how things are built." },
  { id: "disruptx", year: "2023", turn: "Where devices became products." },
  { id: "aldar", year: "2024", turn: "Where a master plan became daily operations." },
  { id: "terminus", year: "2025", turn: "The same smart city work, from the vendor side." },
];

export function CareerStory() {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const cards = Array.from(list.current!.children) as HTMLElement[];
    let raf = 0, front = -1;
    const paint = () => {
      raf = 0;
      let f = -1;
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        // how far the following card has climbed over this one
        const over = next ? Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight)) : 0;
        c.style.setProperty("--over", over.toFixed(3));
        if (c.getBoundingClientRect().top < window.innerHeight * 0.55) f = i;
      });
      if (f !== front) { if (f > front && f >= 0) cue("chapter", f); front = f; }
    };
    const wake = () => { raf ||= requestAnimationFrame(paint); };
    window.addEventListener("scroll", wake, { passive: true }); window.addEventListener("resize", wake); paint();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", wake); window.removeEventListener("resize", wake); };
  }, []);
  return (
    <ol ref={list} className="story">
      {chapters.map((ch, i) => {
        const r = roles.find((x) => x.id === ch.id)!;
        return (
          <li key={ch.id} style={{ ["--i" as string]: i }}>
            <span className="story-year" aria-hidden>{ch.year}</span>
            <div className="story-head">
              <img src={`/logos/${ch.id}-light.png`} alt="" />
              <p>{r.dates} · {r.place}</p>
            </div>
            <img className="story-pic" src={`/img/scenes/lg/${ch.id}.webp`} alt="" loading="lazy" />
            <h3>{ch.turn}</h3>
            <p className="story-role">{r.title}, {r.company}</p>
            <p className="story-sum">{r.summary}</p>
            <Link className="story-go" href={`/career/#${ch.id}`}>See this on my career timeline<span className="sr-only">: {r.company}</span> <span aria-hidden>↗</span></Link>
            <ul>{r.transferable.map((t) => <li key={t}>{t}</li>)}</ul>
          </li>
        );
      })}
    </ol>
  );
}
