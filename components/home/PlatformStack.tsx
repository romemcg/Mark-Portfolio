"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useInView } from "motion/react";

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
  const pick = (i: number) => { setAuto(false); setOn(i); };
  const l = layers[on];
  return (
    <div ref={ref} className="mt-10 grid items-center gap-8 lg:grid-cols-[.8fr_1fr_1.1fr]">
      <ol className="order-2 grid gap-2 lg:order-1">
        {[...layers].reverse().map((x) => { const i = layers.indexOf(x); return (
          <li key={x.name}><button onClick={() => pick(i)} aria-pressed={on === i} className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${on === i ? "border-accent bg-accent/15" : "border-line/10 text-soft hover:border-accent/50 hover:text-ink"}`}><span className="mono text-[.65rem] text-accent">L{i + 1}</span>{x.name}</button></li>
        ); })}
      </ol>
      <div className="stack order-1 hidden sm:block lg:order-2" aria-hidden>
        <div className="stack-inner">
          {layers.map((x, i) => (
            <div key={x.name} onClick={() => pick(i)} className={`plane ${on === i ? "on" : ""}`} style={{ transform: `translateZ(${(i - 2) * 52 + (on === i ? 14 : 0) + (i > on ? 16 : 0)}px)` }}>
              {Array.from({ length: i + 3 }, (_, k) => <i key={k} style={{ left: 22 + ((k * 67 + i * 29) % 200), top: 22 + ((k * 43 + i * 53) % 150) }} />)}
            </div>
          ))}
        </div>
        <div className="relative -mt-[340px] h-[340px]">{[0, 1, 2].map((k) => <span key={k} className="packet" style={{ animationDelay: `${k * 0.93}s`, marginLeft: (k - 1) * 46 }} />)}</div>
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
