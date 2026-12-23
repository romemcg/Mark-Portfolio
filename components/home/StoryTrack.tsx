"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Maturity } from "@/components/Maturity";
import { ProjectCover } from "@/components/ProjectCover";
import { projects } from "@/content/data";
import { projectLevel } from "@/content/recruiting";
import { useStory } from "./useStory";

// Selected work. Vertical scrolling moves the cards sideways; the page scroll itself is never intercepted.
export function StoryTrack({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  const pick = projects.filter((p) => p.type === "Personal").slice(0, 3);
  const story = useStory(768, 720);
  const outer = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  const span = useRef(0);
  const [active, setActive] = useState(0), [preview, setPreview] = useState<number | null>(null);

  useEffect(() => {
    const o = outer.current!, t = track.current!;
    if (!story) { o.style.height = ""; t.style.transform = ""; return; }
    let raf = 0, travel = 0;
    const cards = () => Array.from(t.children) as HTMLElement[];
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, -o.getBoundingClientRect().top / span.current));
      t.style.transform = `translate3d(${-p * travel}px,0,0)`;
      setActive(Math.round(p * (pick.length - 1)));
    };
    const queue = () => { raf ||= requestAnimationFrame(update); };
    const measure = () => {
      const c = cards();
      travel = c[c.length - 1].offsetLeft - c[0].offsetLeft;
      span.current = Math.max(travel, (pick.length - 1) * window.innerHeight * 0.75);
      o.style.height = `${window.innerHeight + span.current}px`;
      update();
    };
    // a card reached by keyboard is scrolled to, so focus is never off screen
    const focus = (e: FocusEvent) => {
      if (!(e.target as HTMLElement).matches(":focus-visible")) return;
      const i = cards().findIndex((c) => c.contains(e.target as Node));
      if (i < 0) return;
      (t.parentElement as HTMLElement).scrollLeft = 0;
      window.scrollTo({ top: o.getBoundingClientRect().top + window.scrollY + (i / (pick.length - 1)) * span.current, behavior: "auto" });
    };
    const ro = new ResizeObserver(measure); ro.observe(t);
    window.addEventListener("resize", measure); window.addEventListener("scroll", queue, { passive: true }); t.addEventListener("focusin", focus);
    measure();
    return () => { ro.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("resize", measure); window.removeEventListener("scroll", queue); t.removeEventListener("focusin", focus); };
  }, [story, pick.length]);

  const shown = preview ?? active;
  return (
    <div ref={outer}>
      <div className={story ? "story-stage" : undefined}>
        <div className="wrap">{head}</div>
        <div className={story ? "story-window" : "wrap"}>
          <div ref={track} className={story ? "story-track" : "mt-10 grid gap-4 md:grid-cols-3"}>
            {pick.map((p, i) => (
              <article key={p.slug} className="card story-card relative flex flex-col p-3" data-on={!story || i === shown}
                onPointerEnter={() => setPreview(i)} onPointerLeave={() => setPreview(null)}>
                <div className="story-shot"><ProjectCover index={i} tech={p.tech} title={p.name} slug={p.slug} /></div>
                <div className="flex flex-1 flex-col p-2 pt-4">
                  <p className="mono text-[.68rem] text-accent">{i + 1} / {pick.length}</p>
                  <h3 className="display mt-1 text-2xl"><Link href={`/projects/${p.slug}/`} className="after:absolute after:inset-0">{p.name}</Link></h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-soft">{p.blurb}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><Maturity level={projectLevel[p.slug]} /><span aria-hidden className="text-sm font-semibold text-accent">View project →</span></div>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="wrap">{children}</div>
      </div>
    </div>
  );
}
