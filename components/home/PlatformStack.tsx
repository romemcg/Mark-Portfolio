"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useInView } from "motion/react";
import { cue } from "@/lib/audio";
import { useScrollProgress } from "../film/useScrollProgress";
import StackImages from "./StackImages";

// Bottom to top. Evidence lines restate verified experience from content/data.ts.
export const layers = [
  { name: "Physical assets", plain: "The real things: rooms, pumps, parking bays and the sensors fitted to them.", tech: "Field devices and building systems such as BMS, access control, CCTV and fire alarm.", where: "Aldar Properties PJSC: technical site surveys for 80+ assets on Project Nexus.", href: "/career/" },
  { name: "Connectivity", plain: "How a reading travels from a device to software without getting lost.", tech: "LoRaWAN, NB-IoT, Sigfox, BLE, Wi-Fi and cellular, with gateways and integration testing.", where: "Disrupt-X: device testing and integration across these protocols.", href: "/projects/disrupt-x-iot-platforms/" },
  { name: "Platform", plain: "One place where data from many vendors is cleaned up, stored and made usable.", tech: "IoT SaaS, APIs, data flows, PRDs and integration flow specifications across device, middleware and application layers.", where: "Terminus Group: product definition for AIoT platforms.", href: "/projects/terminus-presales-programmes/" },
  { name: "Digital twin", plain: "A living model of the place, so people can see what is happening and test what to do.", tech: "Digital twin and command centre solutions that bind telemetry to spatial context.", where: "Interactive case study: one building followed end to end.", href: "/case-study/" },
  { name: "Decisions", plain: "What the people running the place do differently because of all this.", tech: "Dashboards, adoption tracking, governance and supervised automation.", where: "Aldar Properties PJSC: workflow improvements contributed to about 40% faster failure response.", href: "/case-studies/smart-city-solution-blueprint/" },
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
  const prev = useRef(0);
  const pick = (i: number) => { setAuto(false); setOn(i); cue("layer", i); };
  const setOpenTo = (v: number) => {
    setAuto(false);
    layers.forEach((_, i) => { const th = (i + 0.5) / layers.length; if ((prev.current < th) !== (v < th)) cue("layer", i); });
    prev.current = v; setOpen(v);
  };
  // until someone takes over, the layers lift apart as the section scrolls into the middle of the screen
  const free = useRef(true); free.current = auto;
  const onScroll = useCallback((p: number) => { if (free.current) { const v = Math.min(1, Math.max(0, (p - 0.28) * 3)); prev.current = v; setOpen(v); } }, []);
  useScrollProgress(ref, "pass", onScroll);
  const toggleApart = () => {
    setAuto(false); free.current = false;
    const to = open > 0.5 ? 0 : 1, from = open, reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    layers.forEach((_, i) => window.setTimeout(() => cue("layer", to ? i : layers.length - 1 - i), i * 90));
    prev.current = to;
    if (reduce) { setOpen(to); return; }
    const t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 700), e = k * k * (3 - 2 * k); setOpen(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const l = layers[on];
  return (
    <div ref={ref} className="mt-10 grid items-center gap-8 lg:grid-cols-[.7fr_1.6fr_1fr]">
      <div className="order-2 lg:order-1"><ol className="grid gap-2">
        {[...layers].reverse().map((x) => { const i = layers.indexOf(x); return (
          <li key={x.name}><button onClick={() => pick(i)} aria-pressed={on === i} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${on === i ? "border-accent bg-accent/15" : "border-line/10 text-soft hover:border-accent/50 hover:text-ink"}`}><span className="mono text-[.65rem] text-accent">L{i + 1}</span>{x.name}</button></li>
        ); })}
      </ol>
      <div className="mt-6"><StackImages part="mini" on={on} open={open} onPick={pick} onHover={() => cue("photo")} /></div>
      </div>
      <div className="order-1 lg:order-2">
      <StackImages part="main" on={on} open={open} onPick={pick} onHover={() => cue("photo")} />
      <div className="relative z-10 mt-4 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={toggleApart} className="btn text-sm">{open > 0.5 ? "Put it back together" : "Pull it apart"}</button>
        <label className="flex items-center gap-2 text-xs text-soft">Explode
          <input type="range" min={0} max={100} value={Math.round(open * 100)} onChange={(e) => setOpenTo(+e.target.value / 100)} aria-label="Pull the layers apart" />
        </label>
      </div>
      <p className="mt-2 text-center text-xs text-soft">Pick a layer to see it up close.</p>
      </div>
      <div className="card order-3 p-6" aria-live={auto ? "off" : "polite"}>
        <div className="seg" role="group" aria-label="Explanation level">
          <button aria-pressed={mode === "plain"} onClick={() => setMode("plain")}>Plain language</button>
          <button aria-pressed={mode === "tech"} onClick={() => setMode("tech")}>Technical</button>
        </div>
        <p className="mono mt-5 text-[.68rem] uppercase tracking-widest text-accent">Layer {on + 1} of {layers.length}</p>
        <h3 className="display mt-1 min-h-[4.5rem] text-3xl">{l.name}</h3>
        {/* every layer's text shares one cell, so the card keeps one height and the page does not shift */}
        <div className="mt-3 grid leading-relaxed">{layers.flatMap((x, i) => (["plain", "tech"] as const).map((m) => <p key={x.name + m} aria-hidden={!(i === on && m === mode)} className={`[grid-area:1/1] ${i === on && m === mode ? "" : "invisible"}`}>{x[m]}</p>))}</div>
        <Link href={l.href} {...(l.href === "/case-study/" ? { prefetch: false } : {})} className="mt-4 block min-h-[3.5rem] border-t border-line/10 pt-4 text-sm text-soft hover:text-accent">{l.where} →</Link>
      </div>
    </div>
  );
}
