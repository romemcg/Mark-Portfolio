"use client";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { recommendations } from "@/content/data";
import { useScrollProgress } from "../film/useScrollProgress";

/* eslint-disable @next/next/no-img-element */
// Featured recommendations are the ones with portraits. Quotes are shown in full; the complete list is one link away.
const featured = ["Tony Pagliocco", "George Ding", "Salah Berkane", "Muhammad Uzair Akhtar", "Ronnie Francisco", "Numan Al Omary", "Kuhan Jaganathan"].map((n) => recommendations.find((r) => r.name === n)!);
const logo = (org: string) => (/aldar/i.test(org) ? "aldar" : /terminus/i.test(org) ? "terminus" : /disrupt/i.test(org) ? "disruptx" : null);
// my own photographs, placed as in the reference: varied sizes and depths down both sides of the quote
// [file, left %, top %, width vw, travel vh, depth]
const loose: [string, number, number, number, number, "near" | "mid" | "far"][] = [
  ["mark-lounge", -2, 56, 14, -34, "near"], ["mark-venue", 4, 22, 7, -14, "mid"], ["mark-night", 13, 82, 6, -10, "far"],
  ["mark-travel", 86, 18, 10, -22, "mid"], ["mark-about", 88, 62, 9, -46, "near"], ["mark-card", 79, 86, 5, -8, "far"],
];
const N = featured.length;
const ease = (t: number) => t * t * (3 - 2 * t);

export function VoiceStages({ head }: { head: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  // each quote rests for most of its stretch, then the reel moves: two are only ever on screen mid move
  const onP = useCallback((p: number) => {
    const raw = p * (N - 1), i = Math.floor(raw), f = i + ease(Math.min(1, Math.max(0, (raw - i - 0.3) / 0.4)));
    ref.current!.querySelectorAll<HTMLElement>("[data-i]").forEach((el) => el.style.setProperty("--d", (Number(el.dataset.i) - f).toFixed(4)));
    setOn(Math.round(f));
  }, []);
  useScrollProgress(ref, "pin", onP);
  return (
    <section ref={ref} className="reel" style={{ ["--n" as string]: N }}>
      <div className="reel-pin">
        {loose.map(([src, x, y, w, t, depth], i) => <img key={src} src={`/img/${src}.webp`} alt="" loading="lazy" className={`loose loose-${depth} loose-${i}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}vw`, ["--t" as string]: `${t}vh` }} />)}
        <div className="wrap reel-head">{head}<p className="reel-count"><b>{String(on + 1).padStart(2, "0")}</b> / {String(N).padStart(2, "0")}</p></div>
        <div className="wrap reel-body">
          <div className="reel-faces" aria-hidden>
            {featured.map((r, i) => <div key={r.name} data-i={i} className="face" style={{ ["--d" as string]: i, zIndex: i }}><img src={r.photo} alt="" loading="lazy" /></div>)}
          </div>
          <div className="reel-words">
            {featured.map((r, i) => {
              const mark = logo(r.org);
              return (
                <figure key={r.name} data-i={i} className="say" style={{ ["--d" as string]: i }}>
                  <div className="say-org">{mark ? <><img src={`/logos/${mark}-dark.png`} alt={r.org} className="logo-on-light" /><img src={`/logos/${mark}-light.png`} alt={r.org} className="logo-on-dark" /></> : <span>{r.org}</span>}</div>
                  <blockquote data-size={r.quote.length > 400 ? "s" : r.quote.length > 230 ? "m" : "l"}>“{r.quote}”</blockquote>
                  <figcaption><img src={r.photo} alt="" loading="lazy" /><span><b>{r.name}</b>{[r.role, r.org].filter(Boolean).join(", ")}</span></figcaption>
                </figure>
              );
            })}
          </div>
        </div>
        <p className="reel-all"><Link href="/about/#recommendations">Read all {recommendations.length} recommendations</Link></p>
      </div>
    </section>
  );
}
