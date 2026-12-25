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

// Words made only of fine grains: no solid lettering underneath. They gather out of drifting dust, a change of line
// blows them into a stream that settles into the next words, and the pointer pushes a hole through them.
export function ParticleLines({ lines }: { lines: [string, string] }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const s = ref.current!, c = s.querySelector("canvas")!, x = c.getContext("2d")!, still = reduced();
    const N = innerWidth < 700 ? 9000 : 24000;
    const px = new Float32Array(N), py = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
    const lag = new Float32Array(N), pull = new Float32Array(N), lum = new Uint8Array(N), jx = new Float32Array(N), jy = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      px[i] = Math.random() * innerWidth; py[i] = Math.random() * innerHeight;
      lag[i] = Math.random(); pull[i] = 0.008 + Math.random() * 0.016; lum[i] = 70 + Math.random() ** 2 * 185;
      jx[i] = (Math.random() - 0.5) * 1.6; jy[i] = (Math.random() - 0.5) * 1.6;
    }
    let w = 0, h = 0, W = 0, H = 0, d = 1, img: ImageData, buf: Uint32Array, targets: number[][][] = [];
    let shown = -1, since = 0, mx = -999, my = -999, raf = 0, seen = false;
    const sample = (text: string) => {
      const o = document.createElement("canvas"); o.width = w; o.height = h; const g = o.getContext("2d", { willReadFrequently: true })!;
      const set = (f: number) => (g.font = `600 ${f}px "Space Grotesk", sans-serif`);
      let f = Math.min(w * 0.12, h * 0.19); set(f);
      const rows: string[] = []; let row = "";
      for (const word of text.split(" ")) { const next = row ? `${row} ${word}` : word; if (g.measureText(next).width > w * 0.86 && row) { rows.push(row); row = word; } else row = next; }
      rows.push(row);
      const wide = Math.max(...rows.map((r) => g.measureText(r).width)); if (wide > w * 0.88) set((f *= (w * 0.88) / wide));
      g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; rows.forEach((r, i) => g.fillText(r, w / 2, h / 2 + (i - (rows.length - 1) / 2) * f * 1.14));
      const a = g.getImageData(0, 0, w, h).data, out: number[][] = [];
      for (let y = 0; y < h; y += 2) for (let i = 0; i < w; i += 2) if (a[(y * w + i) * 4 + 3] > 128) out.push([i, y]);
      for (let i = out.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [out[i], out[j]] = [out[j], out[i]]; }
      return out.length ? out : [[w / 2, h / 2]];
    };
    const size = () => {
      d = Math.min(devicePixelRatio || 1, 1.5); w = c.clientWidth; h = c.clientHeight; W = c.width = Math.round(w * d); H = c.height = Math.round(h * d);
      img = x.createImageData(W, H); buf = new Uint32Array(img.data.buffer); targets = lines.map(sample);
    };
    // add light to one pixel: grains that overlap glow brighter
    const dot = (i: number, a: number) => { const sum = (buf[i] >>> 24) + a; buf[i] = ((sum > 255 ? 255 : sum) << 24) | 0xfff2e2; };
    const draw = (now: number) => {
      raf = seen ? requestAnimationFrame(draw) : 0;
      const b = s.getBoundingClientRect(), which = b.height - innerHeight < 100 ? Math.floor(performance.now() / 3600) % 2 : -b.top > (b.height - innerHeight) * 0.42 ? 1 : 0;
      const t = targets[which]; if (!t) return;
      if (which !== shown) { shown = which; since = now; }
      const age = (now - since) / 1000, T = now / 1000;
      buf.fill(0);
      for (let i = 0; i < N; i++) {
        const g = t[i % t.length];
        if (still) { px[i] = g[0] + jx[i]; py[i] = g[1] + jy[i]; }
        else {
          // wind: a flowing field that carries the grains before each one settles
          const wind = Math.max(0, 1 - age / (0.7 + lag[i] * 1.1));
          if (wind > 0) {
            vx[i] += (Math.sin(py[i] * 0.011 + T * 1.3 + lag[i]) + 0.9) * wind * 0.62;
            vy[i] += Math.cos(px[i] * 0.008 - T * 1.1 + lag[i] * 2) * wind * 0.55;
          }
          const k = pull[i] * (1 - wind * 0.85);
          vx[i] += (g[0] + jx[i] - px[i]) * k + Math.sin(T * 2 + i) * 0.035; vy[i] += (g[1] + jy[i] - py[i]) * k + Math.cos(T * 1.7 + i) * 0.035;
          const dx = px[i] - mx, dy = py[i] - my, r = dx * dx + dy * dy;
          if (r < 9000) { const f = (((9000 - r) / 9000) * 3.2) / (Math.sqrt(r) + 1); vx[i] += dx * f; vy[i] += dy * f; }
          vx[i] *= 0.85; vy[i] *= 0.85; px[i] += vx[i]; py[i] += vy[i];
        }
        const X = (px[i] * d) | 0, Y = (py[i] * d) | 0;
        if (X < 1 || Y < 1 || X >= W - 1 || Y >= H - 1) continue;
        const p = Y * W + X, a = lum[i];
        dot(p, a);
        if (a > 225) { dot(p + 1, a >> 1); dot(p - 1, a >> 1); dot(p + W, a >> 1); dot(p - W, a >> 1); }
      }
      // loose dust around the words
      for (let i = 0; i < 260; i++) {
        const X = (((i * 97.13 + T * (4 + (i % 7))) % w) * d) | 0, Y = (((i * 57.77 + Math.sin(T * 0.3 + i) * 22 + h) % h) * d) | 0;
        if (X < W && Y < H && X >= 0 && Y >= 0) dot(Y * W + X, 40 + (i % 90));
      }
      x.putImageData(img, 0, 0);
    };
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const leave = () => { mx = my = -999; };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(draw); });
    let last = innerWidth; const resize = () => { if (innerWidth !== last) { last = innerWidth; size(); } };
    document.fonts.load('600 100px "Space Grotesk"').catch(() => {}).then(() => { size(); io.observe(s); });
    // phones play the words on their own loop: a finger scrolling past never pushes the grains
    if (matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches) { s.addEventListener("pointermove", move); s.addEventListener("pointerleave", leave); }
    addEventListener("resize", resize);
    return () => { io.disconnect(); seen = false; cancelAnimationFrame(raf); s.removeEventListener("pointermove", move); s.removeEventListener("pointerleave", leave); removeEventListener("resize", resize); };
  }, [lines]);
  return (
    <section ref={ref} className="plines">
      <div className="sand"><h2 className="sr-only">{lines.join(" ")}</h2><canvas aria-hidden /></div>
    </section>
  );
}
