"use client";
import { useRef, useState } from "react";
import { photos } from "@/content/photos";
import { cue } from "@/lib/audio";

/* eslint-disable @next/next/no-img-element */
// Personal photographs on a turning curve, the front one largest. Any of them opens in full.
const ring = [...photos, ...photos, ...photos];
const links = [["LinkedIn", "https://www.linkedin.com/in/markgomezco"], ["GitHub", "https://github.com/romemcg"]];

export function PhotoFan() {
  const [paused, setPaused] = useState(false);
  const [at, setAt] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const show = (i: number) => { setAt((i + photos.length) % photos.length); if (!viewer.current!.open) viewer.current!.showModal(); cue("photo"); };
  const p = photos[at];
  return (
    <section className="curve" aria-label="Photos of Mark">
      <h2 className="curve-title">Beyond <i>the work.</i></h2>
      <div className="curve-view">
        <ul className="curve-drum" data-paused={paused}>
          {ring.map((x, i) => (
            <li key={i} style={{ ["--i" as string]: i }} aria-hidden={i >= photos.length}>
              <button type="button" tabIndex={i < photos.length ? 0 : -1} onClick={() => show(i)} aria-label={`View full photo: ${x.alt}`}>
                <img src={`/img/${x.id}.webp`} alt={i < photos.length ? x.alt : ""} style={{ objectPosition: x.focal }} loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="curve-links">
        {links.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">{n}</a>)}
        <button type="button" aria-pressed={paused} onClick={() => setPaused((v) => !v)} className="text-xs text-soft underline underline-offset-4">{paused ? "Play" : "Pause"} motion</button>
      </div>
      <dialog ref={viewer} className="viewer" onClick={(e) => e.target === viewer.current && viewer.current!.close()} onKeyDown={(e) => { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); }} aria-label="Full photo">
        <img key={p.id} src={`/img/${p.id}.webp`} alt={p.alt} width={p.width} height={p.height} />
        <p>{p.alt}</p>
        <div><button type="button" onClick={() => show(at - 1)}>Previous</button><button type="button" onClick={() => viewer.current!.close()} autoFocus>Close</button><button type="button" onClick={() => show(at + 1)}>Next</button></div>
      </dialog>
    </section>
  );
}
