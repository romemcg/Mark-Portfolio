"use client";
import { useCallback, useRef, useState } from "react";
import { recommendations } from "@/content/data";
import { proof } from "@/content/recruiting";
import { CountUp } from "@/components/CountUp";
import { Statement } from "@/components/film/Statement";
import { useScrollProgress } from "@/components/film/useScrollProgress";

/* eslint-disable @next/next/no-img-element */
// The phone story: scrolling drives each scene. Wider screens keep their own layout.

// My photo closes into a circle while two lines slide behind it, then a scan turns me into the robot version.
export function Lens() {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "pin");
  return (
    <section ref={ref} className="ph-only mlens" aria-label="Product, built end to end">
      <div className="mlens-pin">
        <div className="mlens-words" aria-hidden><p>Product, built end to end · Product, built end to end</p><p>AIoT · Digital twins · Smart cities · AIoT</p></div>
        <span className="mlens-ring" aria-hidden /><span className="mlens-ring b" aria-hidden />
        <div className="mlens-glass" aria-hidden>
          <img className="human" src="/img/mark-cutout.webp" alt="" />
          <div className="bot"><img src="/img/mark-robot.webp" alt="" /></div>
          <span className="mlens-scan" />
        </div>
        <p className="mlens-stamp" aria-hidden>Mark<span>.</span></p>
      </div>
    </section>
  );
}

const all = [...proof, { value: "~6 yrs", label: "product and engineering experience", where: "" }];

export function PhoneIntro() {
  return (
    <div className="ph-only">
      <div className="ph-intro">
        <Statement text="I grew up in Batangas, Philippines, with big dreams and no clear idea where life would lead me. Today I build connected products in the UAE." accent={6} />
      </div>
      <dl className="ph-nums">
        {all.map((p) => <div key={p.value}><dt className="display"><CountUp value={p.value} /></dt><dd>{p.label}{p.where && <b>{p.where}</b>}</dd></div>)}
      </dl>
    </div>
  );
}

const photos = ["mark-lounge", "mark-venue", "mark-travel", "mark-night"];

// One recommendation fills the screen at a time, with my photographs drifting behind it.
export function PhoneVoices() {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const N = recommendations.length;
  const onP = useCallback((p: number) => setOn(Math.round(p * (N - 1))), [N]);
  useScrollProgress(ref, "pin", onP);
  return (
    <section ref={ref} className="ph-only pv" style={{ ["--n" as string]: N }} aria-label="What people who worked with me say">
      <div className="pv-pin">
        {photos.map((s, i) => <img key={s} src={`/img/${s}.webp`} alt="" loading="lazy" className={`pv-photo p${i}`} />)}
        <p className="pv-count">Recommendations · <b>{on + 1}</b> / {N}</p>
        <div className="pv-stack">
          {recommendations.map((r, i) => (
            <figure key={r.name} className={i === on ? "on" : ""} aria-hidden={i !== on}>
              <blockquote data-size={r.quote.length > 400 ? "s" : r.quote.length > 230 ? "m" : "l"}>“{r.quote}”</blockquote>
              <figcaption>
                {r.photo ? <img src={r.photo} alt="" loading="lazy" /> : <i aria-hidden>{r.name.split(" ").map((w) => w[0]).join("")}</i>}
                <b>{r.name}</b><span>{[r.role, r.org].filter(Boolean).join(", ")}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <a className="pv-skip" href="#after-voices">Skip recommendations ↓</a>
      </div>
    </section>
  );
}
