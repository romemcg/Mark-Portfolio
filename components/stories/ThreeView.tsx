"use client";
import { useEffect, useRef, useState } from "react";
import type { SceneDef, Handle } from "@/lib/story3d/harness";

/** Lazy WebGL canvas for one illustrative 3D scene. Renders only while visible; static frame when motion is reduced. */
export default function ThreeView({ load, step, label, poster }: { load: () => Promise<SceneDef>; step: number; label: string; poster?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const h = useRef<Handle | null>(null);
  const stepRef = useRef(step); stepRef.current = step;
  const [state, setState] = useState<"idle" | "ready" | "none">("idle");

  useEffect(() => {
    const el = wrap.current, c = cv.current; if (!el || !c) return;
    let visible = false, dead = false, io: IntersectionObserver | null = null, ro: ResizeObserver | null = null, started = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const boot = async () => {
      if (started) return; started = true;
      const hn = await import("@/lib/story3d/harness");
      if (!hn.webglOk()) { setState("none"); return; }
      try {
        const def = await load(); if (dead) return;
        const hd = hn.mount(c, def, reduced); h.current = hd;
        const r = el.getBoundingClientRect(); hd.resize(Math.max(2, r.width), Math.max(2, r.height));
        hd.setStep(stepRef.current); hd.setActive(visible); setState("ready");
        ro = new ResizeObserver(([e]) => { const b = e.contentRect; hd.resize(Math.max(2, b.width), Math.max(2, b.height)); }); ro.observe(el);
      } catch { setState("none"); }
    };
    io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { void boot(); h.current?.setActive(true); } else h.current?.setActive(false); }, { rootMargin: "120px", threshold: 0.05 });
    io.observe(el);
    return () => { dead = true; io?.disconnect(); ro?.disconnect(); h.current?.dispose(); h.current = null; };
  }, [load]);
  useEffect(() => { h.current?.setStep(step); }, [step]);

  return (
    <div ref={wrap} className="relative h-full w-full overflow-hidden rounded-xl" style={{ background: "radial-gradient(120% 90% at 50% 20%, #fdfdff 0%, #e8edf6 60%, #d9e0ee 100%)" }}>
      <canvas ref={cv} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />
      {state === "none" && <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-soft">{poster ?? "3D view unavailable on this device. The step list below still explains the sequence."}</div>}
    </div>
  );
}
