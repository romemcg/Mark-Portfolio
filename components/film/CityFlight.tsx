"use client";
import { useEffect, useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";

// A flight over a connected city, drawn live: scrolling moves the camera forward, and data travels along the streets.
const words = [["Sense.", "Sensors on real assets."], ["Connect.", "One platform, many vendors."], ["Decide.", "People act on what they see."]];

export function CityFlight() {
  const ref = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useScrollProgress(ref, "pin");
  useEffect(() => {
    const el = ref.current!, c = canvas.current!, g = c.getContext("2d")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rnd = (n: number) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };
    const towers = Array.from({ length: 150 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      return { x: side * (1.1 + Math.floor(rnd(i) * 5) * 1.15), z: (i / 150) * 60, h: 0.6 + rnd(i + 3) ** 2 * 4, w: 0.35 + rnd(i + 7) * 0.3, lit: rnd(i + 11) > 0.72 };
    });
    let raf = 0, W = 0, H = 0, seen = false;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.25); W = c.width = Math.round(c.clientWidth * d); H = c.height = Math.round(c.clientHeight * d); draw(0); };
    let drawn = 0, lastP = -1;
    const draw = (now: number) => {
      raf = 0;
      // full rate while the reader is scrolling, half rate for the idle traffic
      const q0 = Number(el.style.getPropertyValue("--p") || 0);
      if (now && q0 === lastP && now - drawn < 33) { if (seen) raf = requestAnimationFrame(draw); return; }
      lastP = q0; drawn = now;
      const p = Number(el.style.getPropertyValue("--p") || 0), cam = p * 34 + (calm ? 0 : now * 0.0006);
      const f = Math.max(W, H) * 0.55, hy = H * (0.34 + p * 0.08), eye = 2.6 - p * 0.8;
      const at = (x: number, y: number, z: number) => [W / 2 + (x * f) / z, hy + ((eye - y) * f) / z] as const;
      const line = (a: readonly [number, number], b: readonly [number, number]) => { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); };
      g.fillStyle = "#050b18"; g.fillRect(0, 0, W, H);
      const sky = g.createRadialGradient(W / 2, hy, 0, W / 2, hy, W * 0.6); sky.addColorStop(0, "rgba(59,130,246,.45)"); sky.addColorStop(1, "rgba(59,130,246,0)");
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      g.lineWidth = 1;
      g.strokeStyle = "rgba(96,165,250,.22)"; g.beginPath();
      for (let x = -7; x <= 7; x += 1.15) line(at(x, 0, 0.8), at(x, 0, 40));
      for (let k = 0; k < 34; k++) { const z = ((k * 1.2 - cam) % 40.8 + 40.8) % 40.8 + 0.8; line(at(-8, 0, z), at(8, 0, z)); }
      g.stroke();
      const near = towers.map((t) => ({ t, z: (((t.z - cam) % 60) + 60) % 60 + 1.2 })).sort((a, b) => b.z - a.z);
      for (const { t, z } of near) {
        if (z > 36) continue;
        const fade = Math.min(1, (36 - z) / 16), s = t.x > 0 ? -1 : 1;
        const front = [at(t.x - t.w, 0, z), at(t.x - t.w, t.h, z), at(t.x + t.w, t.h, z), at(t.x + t.w, 0, z)];
        const x = t.x + s * t.w, flank = [at(x, 0, z), at(x, t.h, z), at(x, t.h, z + 0.8), at(x, 0, z + 0.8)];
        for (const [poly, fill] of [[flank, "#0a1730"], [front, "#081226"]] as const) {
          g.beginPath(); poly.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath();
          g.globalAlpha = fade; g.fillStyle = fill; g.fill(); g.strokeStyle = t.lit ? "rgba(125,211,252,.9)" : "rgba(96,165,250,.38)"; g.stroke(); g.globalAlpha = 1;
        }
        g.fillStyle = `rgba(147,197,253,${0.55 * fade})`;
        for (let y = 0.25; y < t.h - 0.15; y += 0.3) for (let k = -1; k <= 1; k++) if (rnd(t.z + y * 7 + k) > 0.55) { const q = at(t.x + k * t.w * 0.55, y, z); g.fillRect(q[0], q[1], Math.max(1, (0.09 * f) / z), Math.max(1, (0.05 * f) / z)); }
        if (t.lit) { const q = at(t.x, t.h + 0.25, z); g.fillStyle = `rgba(186,230,253,${fade})`; g.beginPath(); g.arc(q[0], q[1], Math.max(1.5, (0.05 * f) / z), 0, 7); g.fill(); g.strokeStyle = `rgba(125,211,252,${0.5 * fade})`; g.beginPath(); line(q, at(t.x, t.h, z)); line(q, at(0, 0.05, z + 1.5)); g.stroke(); }
      }
      g.fillStyle = "rgba(224,242,254,.95)";
      for (let k = 0; k < 16; k++) { const lane = [-0.575, 0.575, -1.725, 1.725][k % 4], z = (((k * 2.7 - cam - (calm ? 0 : now * 0.0022)) % 34) + 34) % 34 + 1; const q = at(lane, 0.03, z); g.beginPath(); g.arc(q[0], q[1], Math.max(1, (0.035 * f) / z), 0, 7); g.fill(); }
      if (seen && !calm) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(draw); });
    io.observe(el); window.addEventListener("resize", size); size();
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, []);
  return (
    <section ref={ref} className="city night" aria-label="Sense, connect, decide">
      <div className="city-pin">
        <canvas ref={canvas} aria-hidden />
        <ol>{words.map(([w, line], i) => <li key={w} style={{ ["--k" as string]: i }}><b>{w}</b><span>{line}</span></li>)}</ol>
      </div>
    </section>
  );
}
