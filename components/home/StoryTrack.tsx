"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Maturity } from "@/components/Maturity";
import { projectLevel } from "@/content/recruiting";
import { useStory } from "./useStory";

// Selected work: one active project at a time, its media leading. Vertical scrolling moves the stage; page scroll is never intercepted.
const work = [
  { slug: "likaro", layers: ["likaro-twin", "likaro-storm", "likaro-landing"], name: "LIKARO", alt: "LIKARO mission screen linking a meeting room sensor reading to the digital twin", title: "Learn connected systems by making them break.", line: "I built a 3D studio where a sensor you place, wire and unplug changes what the digital twin knows." },
  { slug: "smart-city-intelligence-hub", layers: ["hub-graph", "hub-home"], name: "Smart City Intelligence Hub", alt: "Knowledge graph view of Smart City Intelligence Hub", title: "See how the smart city stack connects.", line: "I made relationships the main view, so an unfamiliar term leads to the system it belongs to." },
  { slug: "life-os", layers: ["lifeos-today", "lifeos-roadmap", "lifeos-checkins"], name: "LIFE OS", alt: "LIFE OS Today screen with the daily plan", title: "A day you can actually finish.", line: "I made capacity the rule: what does not fit moves to Later instead of becoming an overdue pile." },
];

export function StoryTrack({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  const story = useStory(768, 640);
  const outer = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), bar = useRef<HTMLSpanElement>(null);
  const span = useRef(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const o = outer.current!, t = track.current!;
    const cards = Array.from(t.children) as HTMLElement[];
    if (!story) { o.style.height = ""; t.style.transform = ""; cards.forEach((c) => c.style.removeProperty("--d")); return; }
    let raf = 0, travel = 0;
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, -o.getBoundingClientRect().top / span.current)), at = p * (work.length - 1);
      t.style.transform = `translate3d(${-p * travel}px,0,0)`;
      cards.forEach((c, i) => c.style.setProperty("--d", String(Math.max(-1, Math.min(1, i - at)))));
      bar.current!.style.scale = `${(1 + at) / work.length} 1`;
      setActive(Math.round(at));
    };
    const queue = () => { raf ||= requestAnimationFrame(update); };
    const measure = () => {
      travel = cards[cards.length - 1].offsetLeft - cards[0].offsetLeft;
      span.current = Math.max(travel, (work.length - 1) * window.innerHeight * 0.9);
      o.style.height = `${window.innerHeight + span.current}px`;
      update();
    };
    // a card reached by keyboard is scrolled to, so focus is never off screen
    const focus = (e: FocusEvent) => {
      if (!(e.target as HTMLElement).matches(":focus-visible")) return;
      const i = cards.findIndex((c) => c.contains(e.target as Node));
      if (i < 0) return;
      (t.parentElement as HTMLElement).scrollLeft = 0;
      window.scrollTo({ top: o.getBoundingClientRect().top + window.scrollY + (i / (work.length - 1)) * span.current, behavior: "auto" });
    };
    const ro = new ResizeObserver(measure); ro.observe(t);
    window.addEventListener("resize", measure); window.addEventListener("scroll", queue, { passive: true }); t.addEventListener("focusin", focus);
    measure();
    return () => { ro.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("resize", measure); window.removeEventListener("scroll", queue); t.removeEventListener("focusin", focus); };
  }, [story]);

  return (
    <div ref={outer} className="dark-stage">
      <div className={story ? "story-stage" : "py-16"}>
        <div className="wrap">{head}</div>
        <div className={story ? "story-window" : "wrap"}>
          <div ref={track} className={story ? "story-track" : "mt-10 grid gap-14"}>
            {work.map((p, i) => (
              <article key={p.slug} className="work" data-on={!story || i === active}>
                <span aria-hidden className="work-num">{String(i + 1).padStart(2, "0")}</span>
                <div className={`work-art art-${i}`}>
                  {/* eslint-disable @next/next/no-img-element */}
                  {p.layers.map((src, k) => <img key={src} src={`/img/projects/${src}.webp`} alt={k === 0 ? p.alt : ""} aria-hidden={k !== 0} loading="lazy" className={`layer layer-${k}`} />)}
                  {/* eslint-enable @next/next/no-img-element */}
                </div>
                <div className="work-text">
                  <p className="mono flex flex-wrap items-center gap-3 text-[.72rem] uppercase tracking-[0.16em] text-accent">{p.name}<Maturity level={projectLevel[p.slug]} /></p>
                  <h3 className="display work-title"><Link href={`/projects/${p.slug}/`}>{p.title}</Link></h3>
                  <p className="mt-2 max-w-xl text-soft">{p.line}</p>
                  <Link href={`/projects/${p.slug}/`} tabIndex={-1} aria-hidden className="mt-3 inline-block text-sm font-semibold text-accent">View project ↗</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
        {story && <div className="wrap flex items-center gap-4"><span className="mono text-xs text-accent">{String(active + 1).padStart(2, "0")}</span><span className="work-bar"><span ref={bar} /></span><span className="mono text-xs text-soft">{String(work.length).padStart(2, "0")}</span></div>}
        <div className="wrap">{children}</div>
      </div>
    </div>
  );
}
