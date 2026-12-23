"use client";
import { useEffect, useRef, useState } from "react";

const words = ["manager", "owner", "engineer", "builder"];
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function RotatingClaim() {
  const [i, setI] = useState(0);
  useEffect(() => { if (reduced()) return; const t = setInterval(() => setI((n) => (n + 1) % words.length), 2400); return () => clearInterval(t); }, []);
  return (
    <section className="wrap sec kin" aria-label="Real sensors, real platforms, a real product manager, owner, engineer and builder">
      <p className="display" aria-hidden>Real sensors<i /><br />Real platforms<i /><br />A real product{" "}
        <span key={i} className="kin-word">{[...words[i]].map((c, k) => <span key={k} style={{ animationDelay: `${k * 35}ms` }}>{c}</span>)}</span>
      </p>
    </section>
  );
}

// Lettering made of particles. Scrolling swaps the first line for the second; the pointer scatters it.
export function ParticleLines({ lines }: { lines: [string, string] }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const s = ref.current!, c = s.querySelector("canvas")!, x = c.getContext("2d")!, still = reduced();
    const N = innerWidth < 700 ? 5000 : 12000;
    const p = Array.from({ length: N }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: 0, vy: 0 }));
    let w = 0, h = 0, targets: { dots: number[][]; solid: HTMLCanvasElement }[] = [], shown = -1, fade = 0, mx = -999, my = -999, raf = 0, color = "", seen = false;
    const sample = (text: string) => {
      const o = document.createElement("canvas"); o.width = w; o.height = h; const g = o.getContext("2d")!;
      g.fillStyle = "#fff"; const set = (f: number) => (g.font = `700 ${f}px "Space Grotesk", sans-serif`);
      let f = Math.min(w * 0.13, h * 0.2); set(f);
      const rows: string[] = []; let row = "";
      for (const word of text.split(" ")) { const next = row ? `${row} ${word}` : word; if (g.measureText(next).width > w * 0.88 && row) { rows.push(row); row = word; } else row = next; }
      rows.push(row);
      const wide = Math.max(...rows.map((r) => g.measureText(r).width)); if (wide > w * 0.9) set((f *= (w * 0.9) / wide));
      g.textAlign = "center"; g.textBaseline = "middle"; rows.forEach((r, i) => g.fillText(r, w / 2, h / 2 + (i - (rows.length - 1) / 2) * f * 1.12));
      const d = g.getImageData(0, 0, w, h).data, out: number[][] = [];
      for (let y = 0; y < h; y += 2) for (let i = 0; i < w; i += 2) if (d[(y * w + i) * 4 + 3] > 120) out.push([i, y]);
      for (let i = out.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [out[i], out[j]] = [out[j], out[i]]; }
      return { dots: out.length ? out : [[w / 2, h / 2]], solid: o };
    };
    const tone = () => { color = "#f1f6ff"; };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.6); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); targets = lines.map(sample); tone(); };
    const draw = () => {
      raf = seen ? requestAnimationFrame(draw) : 0;
      const b = s.getBoundingClientRect(); const which = -b.top > (b.height - innerHeight) * 0.42 ? 1 : 0;
      if (!targets[which]) return;
      if (which !== shown) { shown = which; fade = 0; }
      fade = Math.min(1, fade + 0.018);
      const t = targets[which].dots;
      x.clearRect(0, 0, w, h); x.globalAlpha = still ? 1 : fade * 0.8; x.drawImage(targets[which].solid, 0, 0, w, h); x.globalAlpha = 1; x.fillStyle = color;
      for (let i = 0; i < N; i++) {
        const q = p[i], g = t[i % t.length];
        if (still) { q.x = g[0]; q.y = g[1]; } else {
          q.vx += (g[0] - q.x) * 0.014; q.vy += (g[1] - q.y) * 0.014;
          const dx = q.x - mx, dy = q.y - my, r = dx * dx + dy * dy;
          if (r < 8000) { const f = (((8000 - r) / 8000) * 2.6) / (Math.sqrt(r) + 1); q.vx += dx * f; q.vy += dy * f; }
          q.vx *= 0.84; q.vy *= 0.84; q.x += q.vx; q.y += q.vy;
        }
        x.fillRect(q.x, q.y, 2, 2);
      }
    };
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const leave = () => { mx = my = -999; };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(draw); });
        let last = innerWidth; const resize = () => { if (innerWidth !== last) { last = innerWidth; size(); } };
    document.fonts.load('700 100px "Space Grotesk"').catch(() => {}).then(() => { size(); io.observe(s); });
    s.addEventListener("pointermove", move); s.addEventListener("pointerleave", leave); addEventListener("resize", resize);
    return () => { io.disconnect(); seen = false; cancelAnimationFrame(raf); s.removeEventListener("pointermove", move); s.removeEventListener("pointerleave", leave); removeEventListener("resize", resize); };
  }, [lines]);
  return (
    <section ref={ref} className="plines">
      <div className="smoke"><h2 className="sr-only">{lines.join(" ")}</h2><canvas aria-hidden /></div>
    </section>
  );
}
