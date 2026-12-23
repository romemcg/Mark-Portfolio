"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { recommendations } from "@/content/data";
import { useStory } from "./useStory";

// Three featured recommendations, in source order; the complete list stays one link away.
const featured = recommendations.slice(0, 3);
const initials = (n: string) => n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
const photos = ["/img/mark-about.webp", "/img/mark-travel.webp"];

function Voice({ i }: { i: number }) {
  const r = featured[i];
  return (
    <figure className="voice">
      <p className="mono text-[.7rem] uppercase tracking-[0.18em] text-accent">{r.org}</p>
      <blockquote className="voice-quote">“{r.quote}”</blockquote>
      <figcaption className="mt-6 flex flex-col items-center">
        <span aria-hidden className="orb voices-avatar">{initials(r.name)}</span>
        <b className="mt-3 text-ink">{r.name}</b><span className="text-sm text-soft">{r.role}, {r.org}</span>
      </figcaption>
      <p className="mono mt-4 text-[.7rem] text-soft">{i + 1} / {featured.length}</p>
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
    <div className="wrap sec">
      {head}
      <div className="mt-8 grid gap-4">{featured.map((r, k) => <div key={r.name} className="card p-6"><Voice i={k} /></div>)}</div>
      <div className="mt-6">{all}</div>
    </div>
  );
  return (
    <div ref={outer} style={{ height: `${(featured.length + 1) * 100}vh` }}>
      <div className="story-stage">
        <div className="wrap">{head}</div>
        <div className="voice-stack">
          {photos.map((src, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt="" loading="lazy" className="voice-photo" style={{ [k ? "right" : "left"]: "max(24px, calc(50vw - 36rem))", top: k ? "46%" : "12%", rotate: `${k ? 5 : -5}deg`, translate: `0 ${(k ? -1 : 1) * i * 18}px` }} />
          ))}
          {featured.map((r, k) => (
            <div key={r.name} className="voice-slide" data-on={k === i} aria-hidden={k !== i} style={{ translate: `0 ${k === i ? 0 : k < i ? -24 : 24}px` }}><Voice i={k} /></div>
          ))}
        </div>
        {all}
      </div>
    </div>
  );
}
