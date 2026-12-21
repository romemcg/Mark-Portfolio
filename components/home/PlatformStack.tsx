"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useInView } from "motion/react";
import * as sfx from "@/lib/sound";

// Bottom to top. Evidence lines restate verified experience from content/data.ts.
const layers = [
  { name: "Physical assets", plain: "The real things: rooms, pumps, parking bays and the sensors fitted to them.", tech: "Field devices and building systems such as BMS, access control, CCTV and fire alarm.", where: "Aldar: technical site surveys for 80+ assets on Project Nexus.", href: "/career/" },
  { name: "Connectivity", plain: "How a reading travels from a device to software without getting lost.", tech: "LoRaWAN, NB-IoT, Sigfox, BLE, Wi-Fi and cellular, with gateways and integration testing.", where: "Disrupt-X: device testing and integration across these protocols.", href: "/projects/disrupt-x-iot-platforms/" },
  { name: "Platform", plain: "One place where data from many vendors is cleaned up, stored and made usable.", tech: "IoT SaaS, APIs, data flows, PRDs and integration flow specifications across device, middleware and application layers.", where: "Terminus: product definition for AIoT platforms.", href: "/projects/terminus-presales-programmes/" },
  { name: "Digital twin", plain: "A living model of the place, so people can see what is happening and test what to do.", tech: "Digital twin and command centre solutions that bind telemetry to spatial context.", where: "Interactive case study: one building followed end to end.", href: "/case-study/" },
  { name: "Decisions", plain: "What the people running the place do differently because of all this.", tech: "Dashboards, adoption tracking, governance and supervised automation.", where: "Aldar: workflow improvements contributed to about 40% faster failure response.", href: "/case-studies/smart-city-solution-blueprint/" },
];

export function PlatformStack() {
  const [on, setOn] = useState(3);
  const [mode, setMode] = useState<"plain" | "tech">("plain");
  const [auto, setAuto] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { margin: "-20%" });
  useEffect(() => {
    if (!auto || !seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setOn((x) => (x + 1) % layers.length), 3200);
    return () => clearInterval(t);
  }, [auto, seen]);
  const [open, setOpen] = useState(0);        // 0 = stacked, 1 = pulled fully apart
  const [rot, setRot] = useState({ x: 52, z: -38 });
  const [quiet, setQuiet] = useState(false);
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const prev = useRef(0);
  useEffect(() => { setQuiet(sfx.readMuted()); }, []);
  const arm = () => { sfx.enable(); };
  const pick = (i: number) => { arm(); setAuto(false); setOn(i); sfx.tick(i, true); };
  const setOpenTo = (v: number) => {
    arm(); setAuto(false);
    const n = layers.length;
    for (let i = 0; i < n; i++) { const th = (i + 0.5) / n; if ((prev.current < th) !== (v < th)) sfx.tick(i, v > prev.current); }
    if (v < 0.02 && prev.current >= 0.02) sfx.settle();
    prev.current = v; setOpen(v);
  };
  const toggleApart = () => {
    arm(); setAuto(false);
    const to = open > 0.5 ? 0 : 1, from = open, reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sfx.riffle(layers.length, to > from);
    if (to === 0) window.setTimeout(sfx.settle, 380);
    prev.current = to;
    if (reduce) { setOpen(to); return; }
    const t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 700), e = k * k * (3 - 2 * k); setOpen(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const toggleSound = () => { const m = !quiet; setQuiet(m); sfx.setMuted(m); if (!m) { sfx.enable(); sfx.tick(2, true); } };
  const onDown = (e: React.PointerEvent) => { arm(); drag.current = { x: e.clientX, y: e.clientY, moved: 0 }; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
    setRot((r) => ({ x: Math.max(8, Math.min(80, r.x - dy * 0.3)), z: r.z + dx * 0.4 }));
  };
  const onUp = () => { drag.current = null; };
  const l = layers[on];
  return (
    <div ref={ref} className="mt-10 grid items-center gap-8 lg:grid-cols-[.8fr_1fr_1.1fr]">
      <ol className="order-2 grid gap-2 lg:order-1">
        {[...layers].reverse().map((x) => { const i = layers.indexOf(x); return (
          <li key={x.name}><button onClick={() => pick(i)} aria-pressed={on === i} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${on === i ? "border-accent bg-accent/15" : "border-line/10 text-soft hover:border-accent/50 hover:text-ink"}`}><span className="mono text-[.65rem] text-accent">L{i + 1}</span>{x.name}</button></li>
        ); })}
      </ol>
      <div className="order-1 hidden sm:block lg:order-2">
      <div className="stack" aria-hidden onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} style={{ touchAction: "pan-y", cursor: "grab", paddingTop: 110 * open, paddingBottom: 30 * open }}>
        <div className="stack-inner" style={{ transform: `rotateX(${rot.x}deg) rotateZ(${rot.z}deg)`, transition: drag.current ? "none" : undefined }}>
          {layers.map((x, i) => (
            <div key={x.name} onClick={() => { if ((drag.current?.moved ?? 0) < 5) pick(i); }} onPointerEnter={() => sfx.hover()} className={`plane ${on === i ? "on" : ""}`} style={{ transform: `translateZ(${(i - 2) * (52 + 48 * open) + (on === i ? 14 : 0) + (i > on ? 16 : 0)}px)` }}>
              {Array.from({ length: i + 3 }, (_, k) => <i key={k} style={{ left: 22 + ((k * 67 + i * 29) % 200), top: 22 + ((k * 43 + i * 53) % 150) }} />)}
            </div>
          ))}
        </div>
        <div className="relative -mt-[340px] h-[340px]">{[0, 1, 2].map((k) => <span key={k} className="packet" style={{ animationDelay: `${k * 0.93}s`, marginLeft: (k - 1) * 46 }} />)}</div>
      </div>
      <div className="relative z-10 mt-10 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={toggleApart} className="btn text-sm">{open > 0.5 ? "Put it back together" : "Pull it apart"}</button>
        <label className="flex items-center gap-2 text-xs text-soft">Explode
          <input type="range" min={0} max={100} value={Math.round(open * 100)} onChange={(e) => setOpenTo(+e.target.value / 100)} aria-label="Pull the layers apart" />
        </label>
        <button type="button" onClick={toggleSound} aria-pressed={!quiet} className="chip text-xs">{quiet ? "Sound off" : "Sound on"}</button>
      </div>
      <p className="mt-2 text-center text-xs text-soft">Drag to turn. Tap a layer to read it.</p>
      </div>
      <div className="card order-3 p-6" aria-live={auto ? "off" : "polite"}>
        <div className="seg" role="group" aria-label="Explanation level">
          <button aria-pressed={mode === "plain"} onClick={() => setMode("plain")}>Plain language</button>
          <button aria-pressed={mode === "tech"} onClick={() => setMode("tech")}>Technical</button>
        </div>
        <p className="mono mt-5 text-[.68rem] uppercase tracking-widest text-accent">Layer {on + 1} of {layers.length}</p>
        <h3 className="display mt-1 text-3xl">{l.name}</h3>
        <p className="mt-3 min-h-[5.5rem] leading-relaxed">{mode === "plain" ? l.plain : l.tech}</p>
        <Link href={l.href} {...(l.href === "/case-study/" ? { prefetch: false } : {})} className="mt-4 block border-t border-line/10 pt-4 text-sm text-soft hover:text-accent">{l.where} →</Link>
      </div>
    </div>
  );
}
