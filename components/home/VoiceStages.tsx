"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { recommendations } from "@/content/data";
import { useStory } from "./useStory";

// Featured recommendations are the ones with portraits. The complete list stays one link away.
const featured = ["Tony Pagliocco", "George Ding", "Salah Berkane", "Muhammad Uzair Akhtar", "Ronnie Francisco", "Numan Al Omary", "Kuhan Jaganathan"].map((n) => recommendations.find((r) => r.name === n)!);
const initials = (n: string) => n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
// Mark's own photographs, set around the quote. [src, side, top, tilt, drift]
const photos: [string, "left" | "right", string, number, number][] = [
  ["mark-lounge", "left", "38%", -5, -26], ["mark-venue", "left", "72%", 4, 14],
  ["mark-night", "right", "24%", 6, 24], ["mark-travel", "right", "68%", -4, -22],
];

function Voice({ i }: { i: number }) {
  const r = featured[i];
  return (
    <figure className="voice">
      {r.org && <p className="display voice-org">{r.org}</p>}
      <blockquote className="voice-quote">“{r.quote}”</blockquote>
      <figcaption className="mt-6 flex flex-col items-center">
        {r.photo
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={r.photo} alt="" loading="lazy" className="voices-avatar object-cover" />
          : <span aria-hidden className="orb voices-avatar">{initials(r.name)}</span>}
        <b className="mt-3 text-ink">{r.name}</b><span className="text-sm text-soft">{[r.role, r.org].filter(Boolean).join(", ")}</span>
      </figcaption>
      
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
    <div className="dark-stage"><div className="wrap py-16">
      {head}
      <div className="mt-8 grid gap-4">{featured.map((r, k) => <div key={r.name} className="card p-6"><Voice i={k} /></div>)}</div>
      <div className="mt-6">{all}</div>
    </div></div>
  );
  return (
    <div ref={outer} className="dark-stage" style={{ height: `${featured.length * 60 + 100}vh` }}>
      <div className="story-stage voice-bg">
        <div className="wrap text-center">{head}<p className="mono mt-2 text-xs tracking-[0.2em] text-soft">{String(i + 1).padStart(2, "0")} / {String(featured.length).padStart(2, "0")}</p></div>
        {photos.map(([src, side, top, tilt, drift]) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={`/img/${src}.webp`} alt="" loading="lazy" className="voice-photo" style={{ [side]: "max(20px, calc(50vw - 39rem))", top, rotate: `${tilt}deg`, translate: `0 ${(i * drift * 2) / (featured.length - 1)}px` }} />
        ))}
        <div className="voice-stack wrap">
          {featured.map((r, k) => (
            <div key={r.name} className="voice-slide" data-on={k === i} aria-hidden={k !== i} style={{ translate: `0 ${k === i ? 0 : k < i ? -24 : 24}px` }}><Voice i={k} /></div>
          ))}
        </div>
        {all}
      </div>
    </div>
  );
}
