"use client";
import Link from "next/link";
import { useCallback, useRef, useState, useEffect } from "react";
import { recommendations } from "@/content/data";
import { Buddy } from "./Buddy";
import { useAutoProgress } from "../film/useAutoProgress";

/* eslint-disable @next/next/no-img-element */
// Featured recommendations are the ones with portraits. Quotes are shown in full; the complete list is one link away.
const lead = ["Tony Pagliocco", "George Ding", "Salah Berkane", "Muhammad Uzair Akhtar", "Ronnie Francisco", "Numan Al Omary", "Kuhan Jaganathan"];
// all of them: those with a portrait lead, the rest follow with their initials
const featured = [...lead.map((n) => recommendations.find((r) => r.name === n)!), ...recommendations.filter((r) => !lead.includes(r.name))];
const logo = (org: string) => (/aldar/i.test(org) ? "aldar" : /terminus/i.test(org) ? "terminus" : /disrupt/i.test(org) ? "disruptx" : null);
// my own photographs, placed as in the reference: varied sizes and depths down both sides of the quote
// [file, left %, top %, width vw, travel vh, depth]
const loose: [string, number, number, number, number, "near" | "mid" | "far"][] = [
  ["mark-lounge", 1.5, 50, 12.5, -18, "near"], ["mark-venue", 4, 24, 7, -12, "mid"], ["mark-night", 14, 76, 6, -8, "far"],
  ["mark-travel", 86, 20, 10, -16, "mid"], ["mark-about", 88, 60, 9, -28, "near"], ["mark-card", 80, 83, 5, -8, "far"],
];
const N = featured.length;
// one phrase from each, word for word, set in blue
const stress: Record<string, string> = {
  "Tony Pagliocco": "technical depth with human empathy", "George Ding": "very proactive attitude", "Salah Berkane": "strong problem-solving ability",
  "Muhammad Uzair Akhtar": "extensive knowledge of IoT", "Ronnie Francisco": "leadership and strategic thinking", "Numan Al Omary": "real asset to any organization",
  "Kuhan Jaganathan": "elevated collaboration across the teams and clients", "Nazha Nayim": "quickly learn and adapt to new challenges",
  "Ruba Ibrahim": "breaking down complex needs into detailed story maps", "Hanaa Othman": "dedicated and collaborative",
};
export const twoTone = (quote: string, name: string) => {
  const key = stress[name], at = key ? quote.indexOf(key) : -1;
  return at < 0 ? quote : <>{quote.slice(0, at)}<em>{key}</em>{quote.slice(at + key.length)}</>;
};
const ease = (t: number) => t * t * (3 - 2 * t);

export function VoiceStages({ head }: { head: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  // each quote rests for most of its stretch, then the reel moves: two are only ever on screen mid move
  const onP = useCallback((p: number) => {
    const raw = p * (N - 1), i = Math.floor(raw), f = i + ease(Math.min(1, Math.max(0, (raw - i - 0.42) / 0.16)));
    ref.current!.querySelectorAll<HTMLElement>("[data-i]").forEach((el) => el.style.setProperty("--d", (Number(el.dataset.i) - f).toFixed(4)));
    setOn(Math.round(f));
  }, []);
  const { paused, toggle } = useAutoProgress(ref, (N - 1) * 7, onP);
  // size every quote to the screen it is on, so none is cut off and large screens are not left with small type
  useEffect(() => {
    const fit = () => {
      const words = ref.current!.querySelector<HTMLElement>(".reel-words")!;
      const stacked = window.innerWidth < 900 || getComputedStyle(words).overflow === "visible";
      ref.current!.querySelectorAll<HTMLElement>(".say").forEach((say) => {
        const q = say.querySelector("blockquote")!;
        q.style.fontSize = "";
        if (stacked) return;
        const k = { l: 0.038, m: 0.028, s: 0.023 }[q.dataset.size as "l" | "m" | "s"];
        const height = () => Array.from(say.children).reduce((a, c) => a + (c as HTMLElement).offsetHeight, 36);
        let size = Math.max(14, Math.min(window.innerHeight * k, window.innerWidth * 0.055));
        q.style.fontSize = `${size}px`;
        while (size > 11 && height() > words.clientHeight) q.style.fontSize = `${(size -= 0.5)}px`;
      });
    };
    document.fonts.ready.then(fit); window.addEventListener("resize", fit); fit();
    return () => window.removeEventListener("resize", fit);
  }, []);
  return (
    <section ref={ref} className="reel" style={{ ["--n" as string]: N }}>
      <div className="reel-pin">
        <Buddy act="sit" />
        {loose.map(([src, x, y, w, t, depth], i) => <img key={src} src={`/img/${src}.webp`} alt="" loading="lazy" className={`loose loose-${depth} loose-${i}`} style={{ left: `${x}%`, top: `${y}%`, width: `${w}vw`, ["--t" as string]: `${t}vh` }} />)}
        <div className="wrap reel-head">{head}<p className="reel-count"><b>{String(on + 1).padStart(2, "0")}</b> / {String(N).padStart(2, "0")}</p></div>
        <div className="wrap reel-body">
          <div className="reel-words" data-hold>
            {featured.map((r, i) => {
              const mark = logo(r.org);
              return (
                <figure key={r.name} data-i={i} className="say" style={{ ["--d" as string]: i }}>
                  <div className="say-org">{mark ? <><img src={`/logos/${mark}-dark.png`} alt={r.org} className="logo-on-light" /><img src={`/logos/${mark}-light.png`} alt={r.org} className="logo-on-dark" /></> : <span>{r.org}</span>}</div>
                  <blockquote data-size={r.quote.length > 400 ? "s" : r.quote.length > 230 ? "m" : "l"}>“{twoTone(r.quote, r.name)}”</blockquote>
                  <figcaption><span><b>{r.name}</b>{[r.role, r.org].filter(Boolean).join(", ")}</span>{r.photo ? <img src={r.photo} alt="" loading="lazy" /> : <i className="say-initials" aria-hidden>{r.name.split(" ").map((w) => w[0]).join("")}</i>}</figcaption>
                </figure>
              );
            })}
          </div>
        </div>
        <p className="reel-all"><button type="button" className="auto-btn" onClick={toggle} aria-pressed={paused}>{paused ? "Play" : "Pause"}</button><Link href="/about/#recommendations">See all {recommendations.length} on one page</Link></p>
      </div>
    </section>
  );
}
