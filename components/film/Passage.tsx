"use client";
import { useEffect, useRef, useState } from "react";
import { cue } from "@/lib/audio";

// "Factory floor to smart cities": a short scroll driven film of how the work moved. Footage is illustrative
// stock from the supplied Connected Intelligence film, not from any employer. It plays by itself; scrolling moves it faster, or back.
type P = [number, number];
type Shot = { key: string; moves?: boolean; fx: number; chapter: number; front?: P[] };
// outlines traced on a 1280 x 720 frame: what stands in front of the lettering
const operator: P[] = [[462, 668], [470, 560], [488, 430], [515, 395], [565, 368], [600, 355], [590, 325], [582, 300], [596, 284], [596, 262], [606, 250], [614, 215], [642, 188], [690, 177], [736, 189], [762, 218], [771, 262], [762, 300], [760, 318], [786, 345], [802, 362], [850, 378], [894, 408], [900, 428], [1040, 440], [1052, 484], [1050, 615], [1030, 652], [1030, 668]];
const tower: P[] = [[506, 720], [506, 650], [516, 620], [516, 560], [528, 545], [532, 505], [534, 470], [556, 448], [562, 425], [574, 408], [578, 388], [582, 410], [588, 420], [590, 444], [606, 462], [608, 498], [624, 508], [626, 566], [640, 580], [642, 720]];
const shots: Shot[] = [
  { key: "factory", moves: true, fx: 0.34, chapter: 0 },
  { key: "circuit", moves: true, fx: 0.5, chapter: 0 },
  { key: "sensor", fx: 0.74, chapter: 1 },
  { key: "control", fx: 0.54, chapter: 2 },
  { key: "twin", moves: true, fx: 0.56, chapter: 3 },
  { key: "city", fx: 0.45, chapter: 4 },
];
export const chapters = [
  { words: ["Factory", "floor"], meta: "Electronics manufacturing · Samsung Electro-Mechanics · 2020 to 2023" },
  { words: ["Connected", "devices"], meta: "IoT products · Disrupt-X · 2023 to 2024" },
  { words: ["Platforms"], meta: "Operations and data together · Disrupt-X and Aldar" },
  { words: ["Digital", "twins"], meta: "Disrupt-X, Aldar and Terminus" },
  { words: ["Smart", "cities."], meta: "Aldar and Terminus · 2024 to 2026" },
];
const N = shots.length;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };

export function Passage() {
  const [paused, setPaused] = useState(false);
  const [set, setSet] = useState<"" | "wide" | "tall">("");
  const stop = useRef(false);
  stop.current = paused;
  const ref = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null);

  // Every picture, film and word is its own layer and the browser composites them on the graphics chip.
  // Scripts only move clips, opacity and transforms, so nothing is redrawn by hand and nothing stalls at a cut.
  useEffect(() => {
    const s = ref.current!, box = pin.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (max-height: 560px)");
    const layers = Array.from(box.querySelectorAll<HTMLElement>(".ps-shot"));
    let W = 1, H = 1, raf = 0, at = -1, clock = -1, was = 0, last = 0, chapter = -1, seen = false, dead = false, live = "";

    const run = (on: number[]) => {
      if (on.join() === live) return;
      live = on.join();
      layers.forEach((l, k) => { const v = l.querySelector("video"); if (!v) return; if (on.includes(k)) v.play().catch(() => {}); else v.pause(); });
    };
    const clip = (k: number, T: number) => {
      // each cut is its own mask, so one place leads into the next
      if (k === 1) return `circle(${T * 75}% at 50% 45%)`; // out of the chip
      if (k === 2 || k === 3) return `inset(0 0 0 ${(1 - T) * 100}%)`;
      if (k === 4) { const e = T * T; return `inset(${(1 - e) * 16}% ${(1 - e) * 8}% ${(1 - e) * 46}% ${(1 - e) * 56}%)`; } // into the control room screen
      if (k === 5) return `inset(${(1 - T) * 100}% 0 0 0)`; // model up into the city
      return "none"; // circuit fades in over the factory
    };
    const paint = (p: number) => {
      const u = p * N, k = Math.min(N - 1, Math.floor(u)), T = k < N - 1 ? smooth((u - k - 0.68) / 0.32) : 0;
      layers.forEach((l, i) => {
        const on = i === k || (i === k + 1 && T > 0);
        l.style.visibility = on ? "visible" : "hidden";
        if (!on) { l.classList.remove("in"); return; }
        l.style.clipPath = i === k + 1 ? clip(i, T) : "none";
        l.style.opacity = i === k + 1 && i === 1 ? String(T) : i === k + 1 && i === 4 ? String(smooth(T * 2.2)) : "1";
        l.style.setProperty("--z", String(1 + clamp((u - i + 0.3) / 1.3) * 0.06));
        l.style.setProperty("--ink", String(i === k ? clamp(1 - T * 2.5) : 1));
        if (i === k || T > 0.45) l.classList.add("in");
      });
      // the next film starts early, so it is already running when its cut arrives
      run([k, k + 1]);
      const now = shots[T > 0.5 ? k + 1 : k].chapter;
      if (now !== chapter) { if (chapter >= 0) cue("chapter", now); chapter = now; }
    };
    const tick = (time: number) => {
      raf = 0;
      if (dead || !seen || still.matches) { run([]); return; }
      const rect = s.getBoundingClientRect();
      const goal = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
      const dt = Math.min(64, time - last || 16);
      last = time;
      // it plays by itself; scrolling adds to the clock, so scrolling is quicker and scrolling back rewinds
      if (clock < 0) clock = goal; else clock += goal - was;
      was = goal;
      if (!stop.current && rect.top < window.innerHeight * 0.25 && rect.bottom > window.innerHeight * 0.75) clock += dt / 7000;
      clock = clamp(clock);
      let next = at < 0 ? clock : at + (clock - at) * (1 - Math.exp(-dt / 70));
      if (Math.abs(clock - next) < 0.0004) next = clock;
      if (next !== at) { at = next; paint(at); }
      raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
    const size = () => {
      W = box.offsetWidth; H = box.offsetHeight;
      const tall = W < H;
      setSet((v) => (v ? (tall ? "tall" : "wide") : v));
      // trace the person or tower that stands in front of the lettering, for the frame as it is cropped now
      const [iw, ih] = tall ? [608, 1080] : [1920, 1080], k = Math.max(W / iw, H / ih), w = iw * k, h = ih * k;
      layers.forEach((l, i) => {
        const sh = shots[i], f = l.querySelector<HTMLElement>(".ps-front");
        if (!sh.front || !f) return;
        const x0 = Math.max(0, Math.min(1312, sh.fx * 1920 - 304));
        f.style.clipPath = `polygon(${sh.front.map(([px, py]) => {
          let ux = px / 1280; if (tall) ux = (ux * 1920 - x0) / 608;
          return `${(W - w) / 2 + ux * w}px ${(H - h) / 2 + (py / 720) * h}px`;
        }).join(",")})`;
      });
      at = -1; wake();
    };
    // load a screen and a half ahead; run only while on screen
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && !still.matches) { setSet(box.offsetWidth < box.offsetHeight ? "tall" : "wide"); live = ""; at = -1; wake(); } }, { rootMargin: "150% 0px" });
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { live = ""; at = -1; wake(); } else { run([]); clock = -1; } });
    near.observe(s); io.observe(s);
    size();
    window.addEventListener("resize", size);
    return () => { dead = true; run([]); cancelAnimationFrame(raf); near.disconnect(); io.disconnect(); window.removeEventListener("resize", size); };
  }, []);

  return (
    <section ref={ref} className="passage night" aria-label="From the factory floor to smart cities">
      <div ref={pin} className="passage-pin">
        {shots.map((sh, i) => {
          const ch = chapters[sh.chapter], src = set ? `/passage/${set}/${sh.key}` : "";
          return (
            <div key={sh.key} className={`ps-shot ps-c${sh.chapter}`} aria-hidden>
              <div className="ps-media">
                {src && (sh.moves
                  ? <video key={src} muted loop playsInline preload="auto" poster={`${src}.webp`} autoPlay={false}><source src={`${src}.mp4`} type="video/mp4" /><source src={`${src}.webm`} type="video/webm" /></video>
                  // eslint-disable-next-line @next/next/no-img-element
                  : <img src={`${src}.webp`} alt="" decoding="async" />)}
              </div>
              <div className="ps-shade" />
              <p className="ps-words">{ch.words.map((w, r) => <span key={w}><i style={{ ["--n" as string]: r }}>{w}</i></span>)}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {sh.front && <div className="ps-front"><div className="ps-media">{src && <img src={`${src}.webp`} alt="" decoding="async" />}</div></div>}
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
            <img src={`/passage/wide/${["factory", "sensor", "control", "twin", "city"][i]}.webp`} alt="" loading="lazy" />
            <h2>{ch.words.join(" ")}</h2>
            <p>{ch.meta}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
