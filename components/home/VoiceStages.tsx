"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { recommendations } from "@/content/data";
import { useStory } from "./useStory";

// Featured recommendations are the ones with portraits. The complete list stays one link away.
const featured = ["Tony Pagliocco", "George Ding", "Salah Berkane", "Muhammad Uzair Akhtar", "Ronnie Francisco", "Numan Al Omary", "Kuhan Jaganathan"].map((n) => recommendations.find((r) => r.name === n)!);
const initials = (n: string) => n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
// Mark's own photographs, one per recommendation, shown through an arched window behind the portrait.
const scenes = ["mark-lounge", "mark-venue", "mark-night", "mark-travel", "mark-about", "mark-lounge", "mark-venue"];
const logo = (org: string) => (/aldar/i.test(org) ? "aldar" : /terminus/i.test(org) ? "terminus" : /disrupt/i.test(org) ? "disruptx" : null);

// Editorial spread: large portrait, company identity, quote in serif, attribution under a rule.
function Voice({ i }: { i: number }) {
  const r = featured[i], mark = logo(r.org);
  return (
    <figure className="spread">
      <div className="spread-art">
        {/* eslint-disable @next/next/no-img-element */}
        <img src={`/img/${scenes[i]}.webp`} alt="" loading="lazy" className="spread-scene" />
        {r.photo ? <img src={r.photo} alt="" loading="lazy" className="spread-face" /> : <span aria-hidden className="spread-face">{initials(r.name)}</span>}
      </div>
      <div className="spread-text">
        <div className="spread-org">{mark ? <><img src={`/logos/${mark}-dark.png`} alt={r.org} className="spread-logo logo-on-light" /><img src={`/logos/${mark}-light.png`} alt={r.org} className="spread-logo logo-on-dark" /></> : <span>{r.org}</span>}</div>
        <blockquote className="spread-quote" data-long={r.quote.length > 320}>“{r.quote}”</blockquote>
        <figcaption className="spread-by"><b>{r.name}</b><span>{[r.role, r.org].filter(Boolean).join(", ")}</span></figcaption>
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </figure>
  );
}

const all = <p className="text-center"><Link href="/about/#recommendations" className="text-sm text-accent underline underline-offset-4">Read all {recommendations.length} recommendations</Link></p>;

// Scroll driven: nothing advances unless the reader scrolls, and every quote holds still while it is read.
export function VoiceStages({ head }: { head: React.ReactNode }) {
  const story = useStory(900, 720);
  const outer = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!story) return;
    const update = () => {
      const o = outer.current!, p = -o.getBoundingClientRect().top / (o.offsetHeight - window.innerHeight);
      setI(Math.min(featured.length - 1, Math.max(0, Math.floor(p * featured.length))));
    };
    window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update); update();
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [story]);

  if (!story) return (
    <div className="spreads"><div className="wrap py-16">
      {head}
      <div className="mt-10 grid gap-16">{featured.map((r, k) => <Voice key={r.name} i={k} />)}</div>
      <div className="mt-10">{all}</div>
    </div></div>
  );
  return (
    <div ref={outer} className="spreads" style={{ height: `${featured.length * 60 + 100}vh` }}>
      <div className="story-stage">
        <div className="wrap spread-head">{head}<p className="spread-count" aria-live="off"><b>{String(i + 1).padStart(2, "0")}</b> / {String(featured.length).padStart(2, "0")}</p></div>
        <div className="wrap spread-stack">
          {featured.map((r, k) => (
            <div key={r.name} className="voice-slide spread-slide" data-on={k === i} aria-hidden={k !== i}><Voice i={k} /></div>
          ))}
        </div>
        {all}
      </div>
    </div>
  );
}
