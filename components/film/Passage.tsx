"use client";
import { useEffect, useRef, useState } from "react";
import { cue } from "@/lib/audio";

// "Factory floor to smart cities": a short scroll driven film of how the work moved. Footage is illustrative
// stock from the supplied Connected Intelligence film, not from any employer. It plays by itself; scrolling moves it faster, or back.
type Shot = { key: string; moves?: boolean; chapter: number };
const shots: Shot[] = [
  { key: "factory", moves: true, chapter: 0 },
  { key: "circuit", moves: true, chapter: 0 },
  { key: "sensor", chapter: 1 },
  { key: "control", chapter: 2 },
  { key: "twin", moves: true, chapter: 3 },
  { key: "city", chapter: 4 },
];
export const chapters = [
  { words: ["Factory", "floor"], meta: "Electronics manufacturing · Samsung Electro-Mechanics · 2020 to 2023" },
  { words: ["Connected", "devices"], meta: "IoT products · Disrupt-X · 2023 to 2024" },
  { words: ["Platforms"], meta: "Operations and data together · Disrupt-X and Aldar Properties PJSC" },
  { words: ["Digital", "twins"], meta: "Disrupt-X, Aldar Properties PJSC and Terminus Group" },
  { words: ["Smart", "cities."], meta: "Aldar Properties PJSC and Terminus Group · 2024 to 2026" },
];
// Phones show the site's own 3D scenes in place of the footage, one per chapter.
const scene: Record<string, string> = { factory: "samsung", sensor: "marketplace", control: "tunnelnet", twin: "infratwin", city: "crowd" };

export function Passage() {
  const [paused, setPaused] = useState(false);
  const [set, setSet] = useState<"" | "wide" | "tall" | "phone">("");
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLElement>(null), box = useRef<HTMLDivElement>(null), bucket = useRef(-1), chapter = useRef(0);

  const list = set === "phone" ? shots.filter((s) => scene[s.key]) : shots, N = list.length;

  // Scripts only choose which shot is up; the cross-fade and slow zoom are CSS on the graphics chip.
  useEffect(() => {
    const s = ref.current!;
    const pick = () => (innerWidth < 768 ? "phone" : box.current!.offsetWidth < box.current!.offsetHeight ? "tall" : "wide");
    const size = () => setSet((v) => (v ? pick() : v));
    // scrolling picks the shot; it only speaks when the scroll crosses into another one
    const scroll = () => {
      const r = s.getBoundingClientRect();
      if (r.height - innerHeight < 100) return; // phones: one screen, it plays by itself
      const b = Math.min(N - 1, Math.max(0, Math.floor((-r.top / Math.max(1, r.height - innerHeight)) * N)));
      if (b !== bucket.current) { bucket.current = b; setAt(b); }
    };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) setSet(pick()); }, { rootMargin: "150% 0px" });
    const io = new IntersectionObserver(([e]) => { setSeen(e.isIntersecting); if (e.isIntersecting) scroll(); else { bucket.current = -1; if (s.offsetHeight - innerHeight < 100) setAt(0); } });
    near.observe(s); io.observe(s);
    addEventListener("scroll", scroll, { passive: true }); addEventListener("resize", size);
    return () => { near.disconnect(); io.disconnect(); removeEventListener("scroll", scroll); removeEventListener("resize", size); };
  }, []);

  // it moves on by itself
  useEffect(() => {
    if (!seen || paused || at >= N - 1) return;
    const t = setTimeout(() => setAt(at + 1), 3200);
    return () => clearTimeout(t);
  }, [at, seen, paused]);

  // only the film on screen plays
  useEffect(() => {
    box.current!.querySelectorAll<HTMLElement>(".ps-shot").forEach((l, i) => {
      const v = l.querySelector("video");
      if (!v) return;
      if (seen && !paused && i === at) v.play().catch(() => {}); else v.pause();
    });
    const now = list[Math.min(at, N - 1)].chapter;
    if (now !== chapter.current) { chapter.current = now; if (seen) cue("chapter", chapter.current); }
  }, [at, seen, paused, set]);

  return (
    <section ref={ref} className="passage night" aria-label="From the factory floor to smart cities">
      <div ref={box} className="passage-pin">
        {list.map((sh, i) => {
          const ch = chapters[sh.chapter], src = set ? `/passage/${set}/${sh.key}` : "";
          return (
            <div key={sh.key} className={`ps-shot ps-c${sh.chapter}${i === at ? " in" : ""}`} aria-hidden>
              <div className="ps-media">
                {set === "phone" ? <img src={`/img/scenes/lg/${scene[sh.key]}.webp`} alt="" decoding="async" /> : src && (sh.moves
                  ? <video key={src} muted loop playsInline preload="auto" poster={`${src}.webp`} src={`${src}.mp4`} />
                  // eslint-disable-next-line @next/next/no-img-element
                  : <img src={`${src}.webp`} alt="" decoding="async" />)}
              </div>
              <div className="ps-shade" />
              <p className="ps-words">{ch.words.map((w, r) => <span key={w}><i style={{ ["--n" as string]: r }}>{w}</i></span>)}</p>
              <p className="ps-meta">{ch.meta}</p>
            </div>
          );
        })}
        <div className="passage-vignette" aria-hidden />
        <button type="button" className="auto-btn passage-pause" onClick={() => setPaused((v) => !v)} aria-pressed={paused}>{paused ? "Play" : "Pause"}</button>
      </div>
      {/* the same story as text for screen readers, and as still pictures when motion is reduced */}
      <ol className="passage-list">
        {chapters.map((ch, i) => (
          <li key={ch.meta}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <picture><source media="(max-width: 767px)" srcSet={`/img/scenes/lg/${["samsung", "marketplace", "tunnelnet", "infratwin", "crowd"][i]}.webp`} /><img src={`/passage/wide/${["factory", "sensor", "control", "twin", "city"][i]}.webp`} alt="" loading="lazy" /></picture>
            <h2>{ch.words.join(" ")}</h2>
            <p>{ch.meta}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
