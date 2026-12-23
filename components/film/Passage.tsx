"use client";
import { useEffect, useRef, useState } from "react";
import { cue } from "@/lib/audio";

// "Factory floor to smart cities": a short scroll driven film of how the work moved. Footage is illustrative
// stock from the supplied Connected Intelligence film, not from any employer. It plays by itself; scrolling moves it faster, or back.
type P = [number, number];
type Pic = HTMLImageElement | HTMLVideoElement;
const sizeOf = (m: Pic) => (m instanceof HTMLVideoElement ? [m.videoWidth, m.videoHeight] : [m.naturalWidth, m.naturalHeight]);
type Shot = { key: string; moves?: boolean; fx: number; chapter: number; front?: P[] };
// outlines traced on a 1280 x 720 frame: what stands in front of the lettering
const operator: P[] = [[462, 668], [470, 560], [488, 430], [515, 395], [565, 368], [600, 355], [590, 325], [582, 300], [596, 284], [596, 262], [606, 250], [614, 215], [642, 188], [690, 177], [736, 189], [762, 218], [771, 262], [762, 300], [760, 318], [786, 345], [802, 362], [850, 378], [894, 408], [900, 428], [1040, 440], [1052, 484], [1050, 615], [1030, 652], [1030, 668]];
const tower: P[] = [[506, 720], [506, 650], [516, 620], [516, 560], [528, 545], [532, 505], [534, 470], [556, 448], [562, 425], [574, 408], [578, 388], [582, 410], [588, 420], [590, 444], [606, 462], [608, 498], [624, 508], [626, 566], [640, 580], [642, 720]];
const shots: Shot[] = [
  { key: "factory", moves: true, fx: 0.34, chapter: 0 },
  { key: "circuit", moves: true, fx: 0.5, chapter: 0 },
  { key: "sensor", fx: 0.74, chapter: 1 },
  { key: "control", fx: 0.54, chapter: 2, front: operator },
  { key: "twin", moves: true, fx: 0.56, chapter: 3 },
  { key: "city", fx: 0.45, chapter: 4, front: tower },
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
  const stop = useRef(false);
  stop.current = paused;
  const ref = useRef<HTMLElement>(null), pin = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const s = ref.current!, box = pin.current!, c = canvas.current!, ctx = c.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce), (max-height: 560px)");
    const buf = document.createElement("canvas"), b = buf.getContext("2d")!;
    let W = 0, H = 0, raf = 0, at = -1, chapter = -1, dead = false, seen = false, loaded = "";
    let stills: HTMLImageElement[] = [], films: (HTMLVideoElement | null)[] = [], ink = 1, last = 0, drawn = 0, clock = -1, was = 0;

    const load = () => {
      const nearby = s.getBoundingClientRect().top < window.innerHeight * 1.25;
      if (!nearby) return;
      const set = window.innerWidth < window.innerHeight ? "tall" : "wide";
      if (set === loaded) return;
      loaded = set;
      stills = shots.map((sh) => { const im = new Image(); im.src = `/passage/${set}/${sh.key}.webp`; im.decode().then(() => { at = -1; wake(); }, () => {}); return im; });
      films.forEach((v) => v?.remove());
      films = shots.map((sh) => {
        if (!sh.moves) return null;
        const v = document.createElement("video");
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto"; v.className = "passage-film"; v.setAttribute("aria-hidden", "true");
        for (const [ext, type] of [["mp4", "video/mp4"], ["webm", "video/webm"]]) {
          const src = document.createElement("source"); src.src = `/passage/${set}/${sh.key}.${ext}`; src.type = type; v.appendChild(src);
        }
        box.appendChild(v);
        return v;
      });
    };
    // only the pictures on screen are decoding
    const run = (live: number[]) => films.forEach((v, k) => {
      if (!v) return;
      if (live.includes(k)) { if (v.paused) v.play().catch(() => {}); }
      else if (!v.paused) v.pause();
    });

    // where a frame lands on the canvas, with a slow push in
    const place = (im: Pic, zoom: number) => {
      const [iw, ih] = sizeOf(im);
      const k = Math.max(W / iw, H / ih) * zoom;
      const w = iw * k, h = ih * k;
      return { x: (W - w) / 2, y: (H - h) / 2, w, h };
    };
    // a point of the original footage, in the same space as the frame in use
    const point = (sh: Shot, [px, py]: P, r: { x: number; y: number; w: number; h: number }): P => {
      let u = px / 1280;
      if (loaded === "tall") { const x0 = Math.max(0, Math.min(1312, sh.fx * 1920 - 304)); u = (u * 1920 - x0) / 608; }
      return [r.x + u * r.w, r.y + (py / 720) * r.h];
    };
    const pick = (k: number): Pic | null => {
      const v = films[k];
      if (v && v.readyState >= 2) return v;
      const im = stills[k];
      return im && im.complete && im.naturalWidth ? im : null;
    };

    const title = (g: CanvasRenderingContext2D, k: number, u: number, part: "words" | "meta") => {
      const sh = shots[k], ch = chapters[sh.chapter], tall = W < H;
      const first = shots.findIndex((x) => x.chapter === sh.chapter);
      const reveal = smooth((u - first + 0.28) / 0.55);
      if (ink <= 0) return;
      const centre = sh.chapter === 2 || sh.chapter === 4;
      const lines = sh.chapter === 4 && !tall ? ["Smart cities."] : ch.words;
      let size = Math.min(W * (tall ? 0.15 : centre ? 0.1 : 0.082), H * (centre ? 0.17 : 0.135));
      const font = (n: number) => `600 ${n}px "Space Grotesk", system-ui, sans-serif`;
      g.font = font(size);
      const widest = Math.max(...lines.map((l) => g.measureText(l).width));
      if (widest > W * 0.9) { size *= (W * 0.9) / widest; g.font = font(size); }
      const top = [tall ? 0.6 : 0.56, tall ? 0.22 : 0.3, tall ? 0.21 : 0.245, tall ? 0.24 : 0.31, tall ? 0.56 : 0.635][sh.chapter] * H;
      // letters drift against the picture, which gives the frame its depth
      const drift = (u - first - 0.5) * W * (centre ? -0.02 : -0.035);
      let n = 0;
      g.textBaseline = "alphabetic"; g.textAlign = "left";
      if (part === "words") {
        const shade = g.createLinearGradient(0, top - size * 1.6, 0, top + lines.length * size);
        shade.addColorStop(0, "rgba(3,8,20,0)"); shade.addColorStop(0.5, `rgba(3,8,20,${0.42 * ink * reveal})`); shade.addColorStop(1, "rgba(3,8,20,0)");
        g.fillStyle = shade; g.fillRect(0, top - size * 1.6, W, size * (lines.length + 1.6));
      }
      if (part === "words") lines.forEach((line, row) => {
        const w = g.measureText(line).width;
        let x = (centre ? (W - w) / 2 : W * 0.07) + drift;
        const y = top + row * size * 0.94;
        for (const letter of line) {
          const r = smooth(reveal * 2 - (n++) * 0.07);
          g.save(); g.globalAlpha = r * ink;
          g.beginPath(); g.rect(x - size * 0.1, y - size, size * 1.3, size * 1.3); g.clip();
          g.fillStyle = lines.length > 1 && row === 1 ? "#8fb2ff" : "#f4f7ff";
          g.fillText(letter, x, y + (1 - r) * size * 0.75);
          g.restore();
          x += g.measureText(letter).width;
        }
      });
      if (part === "words") return;
      const small = Math.max(tall ? 20 : 13, Math.min(20, W * 0.012));
      g.save(); g.globalAlpha = smooth(reveal * 2 - 1) * ink;
      g.font = `500 ${small}px "DM Sans", system-ui, sans-serif`; g.fillStyle = "#d9e4ff";
      g.textAlign = centre ? "center" : "left";
      const x = (centre ? W / 2 : W * 0.07) + drift * 0.5;
      let y = top + (lines.length - 1) * size * 0.94 + small * 2.4, text = "";
      if (sh.chapter === 4) {
        // a quiet backing so the line stays readable over the lit tower
        const w = Math.min(W * 0.9, g.measureText(ch.meta).width + small * 2);
        g.save(); g.fillStyle = "rgba(4,10,26,.72)"; g.beginPath(); g.roundRect(x - w / 2, y - small * 1.35, w, small * 2, small); g.fill(); g.restore();
      }
      for (const word of ch.meta.split(" ")) {
        if (text && g.measureText(text + " " + word).width > W * 0.86) { g.fillText(text, x, y); y += small * 1.5; text = word; }
        else text = text ? text + " " + word : word;
      }
      g.fillText(text, x, y);
      g.restore();
    };

    const scene = (g: CanvasRenderingContext2D, k: number, u: number, zoomBy = 1, origin?: P) => {
      const sh = shots[k], local = clamp((u - k + 0.3) / 1.3);
      const a = pick(k);
      g.fillStyle = "#050b18"; g.fillRect(0, 0, W, H);
      if (!a) return;
      g.save();
      if (origin) { g.translate(origin[0], origin[1]); g.scale(zoomBy, zoomBy); g.translate(-origin[0], -origin[1]); }
      const r = place(a, 1 + local * 0.06);
      const picture = () => { g.drawImage(a, r.x, r.y, r.w, r.h); };
      picture();
      // light falls away behind the words
      if (sh.chapter === 2 || sh.chapter === 4) { g.fillStyle = "rgba(4,10,26,.5)"; g.fillRect(0, 0, W, H); }
      else {
        const low = sh.chapter === 0;
        const shade = g.createLinearGradient(0, low ? H : 0, low ? 0 : W * 0.7, low ? H * 0.25 : H * 0.5);
        shade.addColorStop(0, "rgba(4,10,26,.82)"); shade.addColorStop(1, "rgba(4,10,26,0)");
        g.fillStyle = shade; g.fillRect(0, 0, W, H);
      }
      title(g, k, u, "words");
      if (sh.front) {
        g.save(); g.beginPath();
        sh.front.forEach((p, j) => { const [x, y] = point(sh, p, r); if (j) g.lineTo(x, y); else g.moveTo(x, y); });
        g.closePath(); g.clip(); picture();
        if (sh.chapter === 2) { g.fillStyle = "rgba(4,10,26,.12)"; g.fillRect(0, 0, W, H); }
        g.restore();
      }
      // the small line stays in front of everything so it can always be read
      title(g, k, u, "meta");
      g.restore();
    };

    // each cut is its own piece of masking, so one place leads into the next
    const cut = (k: number, u: number, T: number) => {
      if (k === 0) {
        // the circuit traces light up over the factory floor, then take over
        scene(ctx, 0, u);
        ctx.fillStyle = `rgba(3,8,20,${T * 0.75})`; ctx.fillRect(0, 0, W, H);
        scene(b, 1, u);
        ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = smooth(T * 1.6); ctx.drawImage(buf, 0, 0); ctx.restore();
        ctx.globalAlpha = smooth((T - 0.6) / 0.4); ctx.drawImage(buf, 0, 0); ctx.globalAlpha = 1;
        return;
      }
      if (k === 3) {
        // into the live screen on the right of the control room
        const r = { x: 0, y: 0, w: W, h: H };
        const a = pick(3), f = a ? place(a, 1.06) : r;
        const p0 = point(shots[3], [812, 118], f), p1 = point(shots[3], [1216, 345], f);
        const mid: P = [Math.min(W * 0.92, (p0[0] + p1[0]) / 2), (p0[1] + p1[1]) / 2];
        ink = clamp(1 - T * 2.5);
        scene(ctx, 3, u, 1 + T * T * 0.12, mid);
        ink = 1;
        scene(b, 4, u);
        const w = Math.min(W * 0.6, p1[0] - p0[0]), h = p1[1] - p0[1], e = T * T;
        const x = (mid[0] - w / 2) * (1 - e), y = (mid[1] - h / 2) * (1 - e);
        ctx.save(); ctx.beginPath(); ctx.rect(x, y, w + (W - w) * e, h + (H - h) * e); ctx.clip(); ctx.globalAlpha = smooth(T * 2.2); ctx.drawImage(buf, 0, 0); ctx.restore();
        return;
      }
      ink = clamp(1 - T * 2.5);
      scene(ctx, k, u, k === 1 ? 1 + T * 0.1 : 1, k === 1 ? [W / 2, H * 0.45] : undefined);
      ink = 1;
      scene(b, k + 1, u);
      let mask: CanvasGradient;
      if (k === 1) {
        // out of the chip at the centre of the board
        const R = Math.hypot(W, H) * 0.75 * T;
        mask = b.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(1, R));
        mask.addColorStop(0, "#000"); mask.addColorStop(0.7, "#000"); mask.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        // a soft edge travels across (device to room) or up (model to city)
        const up = k === 4, len = up ? H : W, edge = len * (1.35 - T * 1.7);
        mask = up ? b.createLinearGradient(0, edge - len * 0.18, 0, edge + len * 0.18) : b.createLinearGradient(edge - len * 0.18, H * 0.12, edge + len * 0.18, -H * 0.12);
        mask.addColorStop(0, "rgba(0,0,0,0)"); mask.addColorStop(1, "#000");
      }
      b.globalCompositeOperation = "destination-in"; b.fillStyle = mask; b.fillRect(0, 0, W, H); b.globalCompositeOperation = "source-over";
      ctx.drawImage(buf, 0, 0);
    };

    const paint = (p: number) => {
      const u = p * N, k = Math.min(N - 1, Math.floor(u)), T = k < N - 1 ? smooth((u - k - 0.68) / 0.32) : 0;
      if (T > 0) cut(k, u, T); else scene(ctx, k, u);
      run(T > 0 ? [k, k + 1] : [k]);
      const now = shots[T > 0.5 ? k + 1 : k].chapter;
      if (now !== chapter) { if (chapter >= 0) cue("chapter", now); chapter = now; }
    };

    const tick = (time: number) => {
      raf = 0;
      if (dead || !seen || still.matches) { run([]); return; }
      const rect = s.getBoundingClientRect();
      // the window opens to full screen as the section arrives
      const enter = smooth(1 - rect.top / window.innerHeight);
      box.style.clipPath = enter < 1 ? `inset(0 ${(1 - enter) * 9}% round ${(1 - enter) * 36}px)` : "";
      const goal = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
      // eased by elapsed time, so it feels the same at 60 or 120 frames a second
      const dt = Math.min(64, time - last || 16);
      last = time;
      // it plays by itself; scrolling adds to the clock, so scrolling is quicker and scrolling back rewinds
      if (clock < 0) clock = goal; else clock += goal - was;
      was = goal;
      if (!stop.current && rect.top < window.innerHeight * 0.25 && rect.bottom > window.innerHeight * 0.75) clock += dt / 17000;
      clock = clamp(clock);
      let next = at < 0 ? clock : at + (clock - at) * (1 - Math.exp(-dt / 70));
      if (Math.abs(clock - next) < 0.0004) next = clock;
      // every frame while scrolling; at rest only as often as the footage changes
      if (next !== at || time - drawn >= 30) { at = next; drawn = time; paint(at); }
      wake();
    };
    const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, 1920 / Math.max(1, box.offsetWidth)));
      W = buf.width = c.width = Math.round(box.offsetWidth * dpr); H = buf.height = c.height = Math.round(box.offsetHeight * dpr);
      if (loaded) load();
      ctx.imageSmoothingQuality = b.imageSmoothingQuality = "high";
      at = -1; wake();
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { if (!still.matches) load(); at = -1; wake(); } else { run([]); clock = -1; at = -1; } }, { rootMargin: "25% 0px" });
    io.observe(s);
    size();
    document.fonts.ready.then(() => { at = -1; wake(); });
    window.addEventListener("resize", size);
    return () => { dead = true; run([]); films.forEach((v) => v?.remove()); cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", size); };
  }, []);

  return (
    <section ref={ref} className="passage night" aria-label="From the factory floor to smart cities">
      <div ref={pin} className="passage-pin">
        <canvas ref={canvas} aria-hidden />
        <div className="passage-vignette" aria-hidden />
        <button type="button" className="auto-btn passage-pause" onClick={() => setPaused((v) => !v)} aria-pressed={paused}>{paused ? "Play" : "Pause"}</button>
        <p className="passage-note">Illustrative stock footage</p>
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
