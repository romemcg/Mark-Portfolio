"use client";
import { cue } from "@/lib/audio";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/* eslint-disable @next/next/no-img-element */
// Continuous gallery: scrolling down moves the track sideways, the project nearest the centre comes forward.
// Each project has its own composition (art-<key>) built from its own screens.
export const items = [
  { slug: "likaro", key: "likaro", name: "LIKARO", kind: "Personal Project", line: "A 3D studio where you learn digital twins by placing, wiring and breaking sensors.", shots: ["likaro-twin", "likaro-storm"] },
  { slug: "smart-city-intelligence-hub", key: "hub", name: "Smart City Intelligence Hub", kind: "Personal Project", line: "The smart city and IoT ecosystem mapped as one connected knowledge graph.", shots: ["hub-home", "hub-graph"] },
  { slug: "life-os", key: "life", name: "LIFE OS", kind: "Personal Project", line: "Planning that connects long term goals to today and adapts when you fall behind.", shots: ["lifeos-finances", "lifeos-career", "lifeos-today"] },
  { slug: "careeros", key: "career", name: "CareerOS", kind: "Personal Project", line: "Tailored CVs built from verified facts only, so nothing can be invented.", shots: ["careeros-match", "careeros-facts", "careeros-cv"] },
  { slug: "aldar-connected-communities", key: "aldar", name: "Aldar Connected Communities", kind: "Professional Project · Aldar Properties PJSC", line: "Smart community technology from master plan vision to daily operations.", shots: ["/img/scenes/aldar.webp"] },
  { slug: "disrupt-x-iot-platforms", key: "aldar", name: "Disrupt-X IoT Platforms", kind: "Professional Project · Disrupt-X", line: "IoT SaaS for smart city and enterprise clients in the UAE, Saudi Arabia and Oman.", shots: ["/img/scenes/disruptx.webp"] },
  { slug: "terminus-infrastructure-digital-twins", key: "aldar", name: "Infrastructure Digital Twins", kind: "Professional Project · Terminus Group", line: "Twin architecture and sensing comparison for wastewater tunnels and destination assets.", shots: ["/img/scenes/infratwin.webp"] },
  { slug: "smart-destination-tourist-park", key: "aldar", name: "Smart Destination for a Tourist Park", kind: "Professional Project · POC planning", line: "Attractions, maintenance and operations in one view, shown on a fictional park.", shots: ["/img/scenes/park.webp"] },
  { slug: "wastewater-tunnel-digital-twin", key: "aldar", name: "Wastewater Tunnel Digital Twin", kind: "Professional Project · Presales", line: "A proposed view of strategic tunnels: monitor, locate and assess.", shots: ["/img/scenes/tunnelnet.webp"] },
  { slug: "wakeful-morning", key: "wake", name: "Wakeful Morning", kind: "Personal Project", line: "A mobile alarm for heavy sleepers, built around wake challenges.", shots: ["wakeful-morning-onboarding"] },
  { slug: "arte-creative-hub", key: "arte", name: "Arte Creative Hub", kind: "Concept", line: "One connected platform for conferences and corporate events.", shots: ["arte-cover", "arte-ticket"] },
];

export function ProjectGallery({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    const s = section.current!, t = track.current!, cards = Array.from(t.children) as HTMLElement[];
    const flat = window.matchMedia("(max-width: 899px), (max-height: 560px), (prefers-reduced-motion: reduce)");
    let raf = 0, x = 0;
    // travel runs from the first card centred to the last card centred
    const centre = (c: HTMLElement) => c.offsetLeft + c.offsetWidth / 2;
    const travel = () => centre(cards[cards.length - 1]) - centre(cards[0]);
    const size = () => { s.style.height = flat.matches ? "" : `${travel() * 0.45 + window.innerHeight}px`; frame(); };
    const paint = () => {
      raf = 0;
      if (flat.matches) { t.style.transform = ""; return; }
      const range = s.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -s.getBoundingClientRect().top / range));
      const goal = p * travel();
      x += (goal - x) * 0.16; if (Math.abs(goal - x) < 0.5) x = goal;
      t.style.transform = `translate3d(${-x}px,0,0)`;
      let best = 0, dist = 1e9;
      cards.forEach((c, i) => {
        const d = (centre(c) - centre(cards[0]) - x) / c.offsetWidth;
        c.style.setProperty("--d", Math.max(-1.6, Math.min(1.6, d)).toFixed(3));
        if (Math.abs(d) < dist) { dist = Math.abs(d); best = i; }
      });
      setOn((was) => { if (was !== best) cue("project", best); return best; });
      if (x !== goal) frame();
    };
    const frame = () => { if (!raf) raf = requestAnimationFrame(paint); };
    // keyboard: bring the focused project to the centre
    const focus = (e: FocusEvent) => {
      const c = (e.target as HTMLElement).closest("li") as HTMLElement | null;
      if (!c || flat.matches || !(e.target as HTMLElement).matches(":focus-visible")) return;
      const range = s.offsetHeight - window.innerHeight;
      window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY + range * ((centre(c) - centre(cards[0])) / travel()) });
    };
    size();
    document.fonts.ready.then(size);
    window.addEventListener("scroll", frame, { passive: true }); window.addEventListener("resize", size); t.addEventListener("focusin", focus);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", frame); window.removeEventListener("resize", size); t.removeEventListener("focusin", focus); };
  }, []);

  const step = (d: number) => (track.current!.children[on + d] as HTMLElement | undefined)?.scrollIntoView({ inline: "center", block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  return (
    <section ref={section} className="gallery" aria-label="Selected projects">
      <div className="gallery-pin">
        <div className="wrap gallery-head">{head}<p className="gallery-count" aria-hidden><b>{String(on + 1).padStart(2, "0")}</b> / {String(items.length).padStart(2, "0")}</p></div>
        <ol ref={track} className="gallery-track" onScroll={(e) => { const t = e.currentTarget, a = t.children[0] as HTMLElement, b = t.children[1] as HTMLElement; const i = Math.max(0, Math.min(items.length - 1, Math.round(t.scrollLeft / (b.offsetLeft - a.offsetLeft || 1)))); setOn((was) => { if (was !== i) cue("project", i); return i; }); }}>
          {items.map((it, i) => (
            <li key={it.slug} data-on={i === on} className={`work art-${it.key}`}>
              <Link href={`/projects/${it.slug}/`} className="work-link">
                <span className="work-art" aria-hidden>{it.shots.map((n, k) => <img key={n} className={`k${k}`} src={n.startsWith("/") ? n : `/img/projects/${n}.webp`} alt="" loading="lazy" />)}</span>
                <span className="work-name">{it.name}</span>
                <span className="work-kind">{it.kind}</span>
                <span className="work-line">{it.line}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="gallery-step">
          <button type="button" onClick={() => step(-1)} disabled={on === 0} aria-label="Previous project">← Previous</button>
          <span aria-live="polite">{on + 1} of {items.length}</span>
          <button type="button" onClick={() => step(1)} disabled={on === items.length - 1} aria-label="Next project">Next →</button>
        </div>
        <div className="wrap gallery-foot">{children}</div>
      </div>
    </section>
  );
}
