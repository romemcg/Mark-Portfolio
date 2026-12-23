"use client";
import { useState } from "react";
import { photos } from "@/content/photos";

/* eslint-disable @next/next/no-img-element */
// Different sides of me on a turning curve. It only moves and responds to hover; nothing opens.
const ring = [...photos, ...photos, ...photos];
const links = [["LinkedIn", "https://www.linkedin.com/in/markgomezco"], ["GitHub", "https://github.com/romemcg"]];

export function PhotoFan() {
  const [paused, setPaused] = useState(false);
  return (
    <section className="curve" aria-label="Photos of Mark">
      <h2 className="curve-title">Beyond <i>the work.</i></h2>
      <div className="curve-view">
        <ul className="curve-drum" data-paused={paused}>
          {ring.map((x, i) => (
            <li key={i} style={{ ["--i" as string]: i }} aria-hidden={i >= photos.length}>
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
