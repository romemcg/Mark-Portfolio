"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { roles, education, projects, certs } from "@/content/data";
import { projectVisual } from "@/content/visuals";
import { Logo } from "@/components/Logo";
import { Drop } from "./Drop";
import { RobotReel } from "./RobotReel";

/* eslint-disable @next/next/no-img-element */
// One full screen per role, everything on it. Scrolling (or the timeline) moves from one to the next.
const extra: Record<string, { name: string; year: string; art: string; work: string[]; stats: [string, string][] }> = {
  samsung: { name: "Samsung Electro-Mechanics", year: "2020", art: "samsung-manufacturing-engineering", work: ["samsung-manufacturing-engineering"], stats: [["Feb 2022", "Promoted to Manager"], ["End to end", "Concept to production ramp up"], ["Korea", "Worked with headquarters teams"], ["Awards", "Best Practitioner, Most Improved Process"]] },
  disruptx: { name: "Disrupt-X", year: "2023", art: "disrupt-x-iot-platforms", work: ["disrupt-x-iot-platforms", "disrupt-x-marketplace"], stats: [["6 months", "Engineer to Product Manager"], ["~15%", "Platform adoption growth"], ["95%+", "UAT success rate"], ["3", "Countries: UAE, KSA, Oman"]] },
  aldar: { name: "Aldar Properties PJSC", year: "2024", art: "aldar-connected-communities", work: ["aldar-connected-communities"], stats: [["~40%", "Faster failure response"], ["~25%", "Lower energy costs"], ["AED 30M+", "Digital platforms portfolio"], ["3", "Developments"]] },
  terminus: { name: "Terminus Group", year: "2025", art: "terminus-presales-programmes", work: ["terminus-presales-programmes"], stats: [["15", "Smart home use cases"], ["50+", "Property developers mapped"], ["4", "Hospitality solution pillars"], ["13", "Technology domains (proposal)"]] },
};
const list = [...roles].sort((a, b) => a.start - b.start);
const short: Record<string, string> = { samsung: "Samsung", disruptx: "Disrupt-X", aldar: "Aldar", terminus: "Terminus" };
const stops = [["Hello", "Intro"], ...list.map((r) => [extra[r.id].year, short[r.id]]), ["Now", "northmark"]];

export function CareerDeck() {
  const ref = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const n = stops.length;

  useEffect(() => {
    const el = ref.current!; let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), p = Math.min(0.999, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      setAt(Math.floor(p * n));
    };
    // shrink a screen's content only if a short window cannot hold it
    const fit = () => el.querySelectorAll<HTMLElement>(".cd-fit").forEach((f) => {
      f.style.zoom = "1";
      if (innerWidth < 900) return;
      const room = f.parentElement!.clientHeight - 146;
      if (f.offsetHeight > room) f.style.zoom = String(Math.max(0.74, room / f.offsetHeight));
    });
    const ask = () => { if (!raf) raf = requestAnimationFrame(read); };
    const size = () => { fit(); ask(); };
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", size);
    document.fonts.ready.then(size); read();
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", size); cancelAnimationFrame(raf); };
  }, [n]);

  const go = (i: number) => { const el = ref.current!; scrollTo({ top: el.offsetTop + (el.offsetHeight - innerHeight) * ((i + 0.5) / n), behavior: "smooth" }); };
  const slide = (i: number) => `cd-slide${at === i ? " on" : ""}${i < at ? " past" : ""}`;

  return (
    <section ref={ref} className="cd" style={{ ["--stops" as string]: n }} aria-label="Career, role by role">
      <div className="cd-pin">
        <article className={slide(0)}>
          <div className="cd-fit cd-intro">
            <div>
              <p className="eyebrow">Career</p>
              <Drop as="h1" className="cd-name" text="From components to cities." />
              <p className="cd-lead">Electronics manufacturing first, then IoT, smart city platforms and AI products.</p>
              <div className="cd-creds">
                <section><h3>Education</h3><ul className="cd-edu">{education.map((e) => <li key={e.school}><Logo id={e.school.startsWith("Phil") ? "pcu" : "ub"} name={e.school} size={44} square /><div><b>{e.what}</b><span>{e.school} · {e.dates}</span></div></li>)}</ul></section>
                <section><h3>Licences and certifications</h3><ul className="cd-certs">{certs.map((c) => <li key={c}>{c}</li>)}</ul></section>
              </div>
              <button type="button" className="btn btn-accent" onClick={() => go(1)}>Start at 2020 <span aria-hidden>→</span></button>
            </div>
            <figure className="cd-photo"><img src="/img/mark-about.webp" alt="Mark Gomez" /></figure>
          </div>
        </article>

        {list.map((r, k) => {
          const x = extra[r.id], v = projectVisual[x.art];
          return (
            <article key={r.id} className={slide(k + 1)}>
              <div className={r.bullets.join("").length > 900 ? "cd-fit cd-job dense" : "cd-fit cd-job"}>
                <div>
                  <Drop as="h2" className="cd-name" text={x.name} />
                  <div className="cd-role"><Logo id={r.id} name={r.company} size={44} /><div><b>{r.title}</b><span>{r.place} · {r.dates}</span>{r.earlier && <span>{r.earlier}</span>}</div></div>
                  <p className="cd-lead">{r.summary}</p>
                  <ul className="cd-did">{r.bullets.map((b, j) => <li key={b} style={{ ["--n" as string]: j }}>{b}</li>)}</ul>
                  <ul className="cd-stats">{x.stats.map(([big, small], j) => <li key={small} style={{ ["--n" as string]: j }}><b>{big}</b><span>{small}</span></li>)}</ul>
                  <p className="cd-tools">{[...r.tools, ...r.transferable].join("  ·  ")}</p>
                  <p className="cd-links">{x.work.map((w) => { const p = projects.find((q) => q.slug === w); return p && <Link key={w} href={`/projects/${w}/`} tabIndex={at === k + 1 ? 0 : -1}>{p.name} <span aria-hidden>→</span></Link>; })}</p>
                </div>
                <figure className="cd-art">{r.id === "terminus" ? <RobotReel active={at === k + 1} /> : <img src={v.src} alt={v.alt} loading="lazy" decoding="async" />}</figure>
              </div>
            </article>
          );
        })}

        <article className={slide(n - 1)}>
          <div className="cd-fit cd-now">
            <p className="eyebrow">Oct 2026 to present</p>
            <Drop as="h2" className="cd-name" text="northmark" />
            <p className="cd-lead">Senior Consultant, AI &amp; Digital Products (freelance). Independent consulting, not full time employment.</p>
            <p className="cd-lead">Alongside it: building my own products and learning how to make AI reliable inside real systems.</p>
            <Link href="/projects/" className="btn btn-accent" tabIndex={at === n - 1 ? 0 : -1}>See what I&rsquo;m building <span aria-hidden>→</span></Link>
          </div>
        </article>

        <nav className="cd-line" aria-label="Career timeline" style={{ ["--done" as string]: at / (n - 1) }}>
          {stops.map(([year, name], i) => <button key={name} type="button" onClick={() => go(i)} aria-current={at === i ? "step" : undefined}><b>{year}</b><span>{name}</span></button>)}
        </nav>
      </div>
      {/* anchors so links to a role still land on it */}
      {list.map((r, k) => <span key={r.id} id={r.id} className="cd-anchor" style={{ top: `calc((100% - 100vh) * ${(k + 1.5) / n})` }} />)}
    </section>
  );
}
