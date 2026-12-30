"use client";
import { cue } from "@/lib/audio";
import { useEffect, useRef } from "react";

// My photo, with a robot version of me underneath. Hexagon armour plates assemble where the cursor or finger
// goes, glow while they are changing and dissolve behind it. A click or tap transforms the whole figure,
// and one scan sweeps over it after the intro so visitors know it is there.
type Cell = { x: number; y: number; a: number; n: number };

export function RobotMask() {
  const box = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current!, c = canvas.current!, ctx = c.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const human = document.createElement("canvas"), robot = document.createElement("canvas"), layer = document.createElement("canvas");
    let cells: Cell[] = [], W = 0, H = 0, R = 0, raf = 0, last = 0, dead = false, ro: ResizeObserver | undefined;
    const pointer = { x: 0, y: 0, ex: 0, ey: 0, on: false };
    let full = false, wave = { x: 0, y: 0, t: -1e9 }, scan = -1e9, hold: ReturnType<typeof setTimeout>, intro: ReturnType<typeof setInterval>;
    const SCAN = 2600, dive = el.closest(".dive");

    const hex = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
      g.moveTo(x, y - r);
      for (let k = 1; k < 6; k++) g.lineTo(x + r * Math.sin((k * Math.PI) / 3), y - r * Math.cos((k * Math.PI) / 3));
      g.closePath();
    };

    const draw = (now: number) => {
      raf = 0;
      const dt = Math.min(250, now - (last || now - 16)); last = now;
      // the plates trail a little behind the cursor, which gives the movement weight
      const k = reduce ? 1 : 1 - Math.exp(-dt / 70);
      pointer.ex += (pointer.x - pointer.ex) * k; pointer.ey += (pointer.y - pointer.ey) * k;
      const sweep = (now - scan) / SCAN, band = sweep >= 0 && sweep <= 1 ? sweep * 1.35 * H - 0.1 * H : null;
      let busy = pointer.on || band !== null;
      // scrolling into the opening builds the robot from the feet up; scrolling back takes it off again
      const d = dive?.getBoundingClientRect();
      const made = d && !reduce ? Math.min(1, Math.max(0, (-d.top / Math.max(1, d.height - window.innerHeight) - 0.03) / 0.26)) : 0;
      for (const s of cells) {
        let t = 0;
        if (pointer.on && Math.hypot(s.x - pointer.ex, s.y - pointer.ey) < R * (0.75 + s.n * 0.55)) t = 1;
        if (band !== null && s.y < band + s.n * R * 0.5 && s.y > band - H * 0.2 - s.n * R) t = 1;
        // a click sends a wave outwards, changing each plate as the wave reaches it
        const reached = now - wave.t > (Math.hypot(s.x - wave.x, s.y - wave.y) / H) * 900 + s.n * 160;
        if (full ? reached : !reached) t = 1;
        if (made > 0 && s.y / H > 1.04 - made * 1.12 - s.n * 0.06) t = 1;
        const speed = reduce ? 1 : t > s.a ? 1 - Math.exp(-dt / 90) : 1 - Math.exp(-dt / (170 + s.n * 260));
        s.a += (t - s.a) * speed;
        if (s.a < 0.004) s.a = 0;
        if (Math.abs(t - s.a) > 0.004 || now - wave.t < 1200) busy = true;
      }

      const g = layer.getContext("2d")!, r = R / 4.6;
      const shape = (into: CanvasRenderingContext2D) => { into.beginPath(); for (const s of cells) if (s.a) hex(into, s.x, s.y, r * Math.min(1, s.a * 1.25) * 1.08); into.fill(); };
      ctx.clearRect(0, 0, W, H); ctx.drawImage(human, 0, 0);
      ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "#000"; shape(ctx); ctx.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, W, H); g.fillStyle = "#000"; shape(g);
      g.globalCompositeOperation = "source-in"; g.drawImage(robot, 0, 0); g.globalCompositeOperation = "source-over";
      ctx.drawImage(layer, 0, 0);

      // glowing seams on plates that are part way, and the scan line, only where my figure is
      ctx.globalCompositeOperation = "source-atop";
      ctx.lineWidth = Math.max(1, W / 340);
      for (const s of cells) {
        const edge = 4 * s.a * (1 - s.a);
        if (edge < 0.06) continue;
        ctx.strokeStyle = `rgba(90, 200, 255, ${Math.min(1, edge)})`; ctx.fillStyle = `rgba(90, 200, 255, ${edge * 0.22})`;
        ctx.beginPath(); hex(ctx, s.x, s.y, r * Math.min(1, s.a * 1.25) * 0.94); ctx.fill(); ctx.stroke();
      }
      if (band !== null) {
        const glow = ctx.createLinearGradient(0, band - H * 0.05, 0, band + H * 0.012);
        glow.addColorStop(0, "rgba(90,200,255,0)"); glow.addColorStop(0.85, "rgba(90,200,255,.55)"); glow.addColorStop(1, "rgba(235,250,255,.95)");
        ctx.fillStyle = glow; ctx.fillRect(0, band - H * 0.05, W, H * 0.062);
      }
      ctx.globalCompositeOperation = "source-over";
      if (busy && !dead) raf = requestAnimationFrame(draw); else last = 0;
    };
    const wake = () => { if (!raf && W && !dead) raf = requestAnimationFrame(draw); };

    const size = (a: HTMLImageElement, b: HTMLImageElement) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.round(el.offsetWidth * dpr); H = Math.round(el.offsetHeight * dpr);
      if (!W || !H) return;
      for (const [cv, img] of [[human, a], [robot, b]] as const) { cv.width = W; cv.height = H; cv.getContext("2d")!.drawImage(img, 0, 0, W, H); }
      c.width = layer.width = W; c.height = layer.height = H;
      R = W * 0.34;
      const r = R / 4.6, dx = r * Math.sqrt(3), dy = r * 1.5;
      cells = [];
      for (let row = 0; row * dy < H + r; row++)
        for (let col = 0; col * dx < W + dx; col++) {
          const n = Math.abs(Math.sin(row * 127.1 + col * 311.7) * 43758.5453) % 1;
          cells.push({ x: col * dx + (row % 2 ? dx / 2 : 0), y: row * dy, a: 0, n });
        }
      draw(performance.now());
    };

    const local = (e: PointerEvent | MouseEvent) => {
      const b = el.getBoundingClientRect();
      const fx = (e.clientX - b.left) / b.width, fy = (e.clientY - b.top) / b.height;
      return { x: fx * W, y: fy * H, over: fx > -0.1 && fx < 1.1 && fy > 0 && fy < 1 };
    };
    const move = (e: PointerEvent) => {
      const p = local(e);
      clearTimeout(hold);
      if (p.over && !pointer.on) { pointer.ex = p.x; pointer.ey = p.y; cue("plate"); }
      pointer.x = p.x; pointer.y = p.y; pointer.on = p.over;
      wake();
    };
    const up = (e: PointerEvent) => { if (e.pointerType !== "mouse") hold = setTimeout(() => { pointer.on = false; wake(); }, 1200); };
    const click = (e: MouseEvent) => {
      const p = local(e);
      if (!p.over || (e.target as Element).closest("a, button, input")) return;
      cue("transform"); full = !full; wave = { x: p.x, y: p.y, t: performance.now() }; wake();
    };

    Promise.all([load("/img/mark-cutout.webp"), load("/img/mark-robot.webp")]).then(([a, b]) => {
      if (dead) return;
      ro = new ResizeObserver(() => size(a, b)); ro.observe(el);
      size(a, b);
      el.classList.add("is-ready");
      window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerdown", move, { passive: true });
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); window.addEventListener("click", click);
      // wait for the intro to leave the screen before the one-off scan
      if (!reduce) intro = setInterval(() => { if (!document.querySelector(".intro, html:not([data-intro-seen]) .avi")) { clearInterval(intro); scan = performance.now() + 700; wake(); } }, 250);
    }).catch(() => {});

    return () => {
      dead = true; window.removeEventListener("scroll", wake); cancelAnimationFrame(raf); clearTimeout(hold); clearInterval(intro); ro?.disconnect();
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); window.removeEventListener("click", click);
    };
  }, []);

  return (
    <span ref={box} className="ed-me">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/mark-cutout.webp" alt="" />
      <canvas ref={canvas} />
    </span>
  );
}
