"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Drop } from "./Drop";

/* eslint-disable @next/next/no-img-element */
export type CaseSlide = { href: string; short: string; meta: string; title: string; blurb: string; flow: string[]; decision?: string; img: string; alt: string; note: string };

// The case studies play sideways, one full screen each, as the page scrolls.
export function CaseDeck({ cases }: { cases: CaseSlide[] }) {
  const ref = useRef<HTMLElement>(null), track = useRef<HTMLOListElement>(null), bar = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const n = cases.length;
  useEffect(() => {
    const el = ref.current!, t = track.current!; let raf = 0, shown = 0, seen = true;
    const wide = matchMedia("(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)");
    const tick = () => {
      raf = 0;
      if (!wide.matches) { t.style.transform = ""; setAt(-1); return; }
      const r = el.getBoundingClientRect(), goal = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      shown += (goal - shown) * 0.16;
      if (Math.abs(goal - shown) < 0.0002) shown = goal;
      t.style.transform = `translate3d(${-shown * (n - 1) * 100}vw,0,0)`;
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`;
      setAt(Math.round(shown * (n - 1)));
      if (shown !== goal && seen) ask();
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) ask(); });
    io.observe(el); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); ask();
    return () => { io.disconnect(); removeEventListener("scroll", ask); removeEventListener("resize", ask); cancelAnimationFrame(raf); };
  }, [n]);
  const go = (i: number) => { const el = ref.current!; scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) * (i / (n - 1)), behavior: "smooth" }); };
  return (
    <section ref={ref} className="csd" style={{ ["--n" as string]: n }} aria-label="Case studies">
      <div className="csd-pin">
        <ol ref={track} className="csd-track">
          {cases.map((c, i) => (
            <li key={c.href} className={`csd-slide tone${i % 3}${at === i || at === -1 ? " on" : ""}`}>
              <b className="csd-no" aria-hidden>{String(i + 1).padStart(2, "0")}</b>
              <div className="csd-text">
                <p className="csd-meta">{c.meta}</p>
                <Drop as="h2" text={c.title} />
                <p className="csd-blurb">{c.blurb}</p>
                {c.decision && <p className="csd-call"><b>A call I made</b>{c.decision}</p>}
                <Link href={c.href} className="csd-go" onFocus={() => at >= 0 && at !== i && go(i)}>Read the case <span aria-hidden>→</span></Link>
              </div>
              <figure><img src={c.img} alt={c.alt} loading={i < 2 ? "eager" : "lazy"} decoding="async" /><figcaption>{c.note}</figcaption></figure>
              <ol className="csd-flow" aria-label="Path">{c.flow.map((f, j) => <li key={f} style={{ ["--j" as string]: j }}>{f}</li>)}</ol>
            </li>
          ))}
        </ol>
        <nav className="csd-nav" aria-label="Jump to a case study">
          <i ref={bar} aria-hidden />
          {cases.map((c, i) => <button key={c.href} type="button" onClick={() => go(i)} aria-current={at === i ? "step" : undefined}>{c.short}</button>)}
        </nav>
      </div>
    </section>
  );
}
