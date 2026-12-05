"use client";
import { useState } from "react";

// Schematic, not a survey map: equirectangular positions from approximate coordinates.
const pt = (lon: number, lat: number): [number, number] => [(lon - 36) * 10, (44 - lat) * 10];
const places = [
  { id: "ph", name: "Batangas, Philippines", ll: [121.0, 13.8], tag: "Home and first chapter", text: "Electronics engineering at the University of Batangas, then Samsung Electro-Mechanics in the Philippines.", dx: 0, dy: 28, anchor: "middle", short: "Philippines" },
  { id: "kr", name: "South Korea", ll: [127.1, 37.3], tag: "Headquarters collaboration", text: "Coordinated with teams at Samsung headquarters in South Korea.", dx: 0, dy: -16, anchor: "middle", short: "South Korea" },
  { id: "ae", name: "United Arab Emirates", ll: [54.8, 24.7], tag: "Base since 2023", text: "Disrupt-X in Dubai, Aldar in Abu Dhabi and Terminus Group in Dubai.", dx: 6, dy: -20, anchor: "middle", short: "UAE" },
  { id: "sa", name: "Saudi Arabia", ll: [46.7, 24.7], tag: "Client markets", text: "IoT SaaS platforms for smart city and enterprise clients at Disrupt-X.", dx: -12, dy: 4, anchor: "end", short: "Saudi Arabia" },
  { id: "om", name: "Oman", ll: [58.4, 22.4], tag: "Client markets", text: "IoT SaaS platforms for smart city and enterprise clients at Disrupt-X.", dx: 0, dy: 28, anchor: "middle", short: "Oman" },
];
const arcs = [["ph", "kr"], ["ph", "ae"], ["ae", "sa"], ["ae", "om"]];

export function ExperienceMap() {
  const [on, setOn] = useState("ae");
  const cur = places.find((p) => p.id === on)!;
  const at = (id: string) => pt(...(places.find((p) => p.id === id)!.ll as [number, number]));
  return (
    <div className="mt-10 grid gap-4 lg:grid-cols-[1.7fr_1fr]">
      <div className="card overflow-hidden p-2">
        <svg viewBox="0 0 960 420" className="h-auto w-full" aria-hidden>
          <defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="rgb(148 184 255 / .18)" /></pattern></defs>
          <rect width="960" height="420" fill="url(#dots)" />
          {arcs.map(([a, b]) => { const [x1, y1] = at(a), [x2, y2] = at(b); const lift = Math.hypot(x2 - x1, y2 - y1) * 0.24; const hot = a === on || b === on;
            return <path key={a + b} className="flowline" d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - lift} ${x2} ${y2}`} fill="none" stroke="rgb(var(--accent))" strokeWidth={hot ? 2.2 : 1.2} opacity={hot ? 1 : 0.4} />; })}
          {places.map((p) => { const [x, y] = at(p.id); const hot = p.id === on;
            return (
              <g key={p.id} onClick={() => setOn(p.id)} style={{ cursor: "pointer" }}>
                <circle cx={x} cy={y} r="24" fill="transparent" />
                {hot && <circle cx={x} cy={y} r="14" fill="rgb(var(--accent) / .2)" stroke="rgb(var(--accent) / .6)" />}
                <circle cx={x} cy={y} r="5" fill={hot ? "rgb(var(--signal))" : "rgb(var(--accent))"} />
                <text x={x + p.dx} y={y + p.dy} textAnchor={p.anchor as "middle"} fontSize="17" fontWeight={hot ? 700 : 500} fill="rgb(var(--ink))">{p.short}</text>
              </g>
            ); })}
        </svg>
      </div>
      <div className="card flex flex-col p-6">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Places">
          {places.map((p) => <button key={p.id} onClick={() => setOn(p.id)} aria-pressed={on === p.id} className={`chip !py-1.5 ${on === p.id ? "!border-accent !text-ink" : "hover:text-ink"}`}>{p.short}</button>)}
        </div>
        <div aria-live="polite" className="mt-6">
          <p className="mono text-[.68rem] uppercase tracking-widest text-accent">{cur.tag}</p>
          <h3 className="display mt-2 text-2xl">{cur.name}</h3>
          <p className="mt-3 leading-relaxed text-soft">{cur.text}</p>
        </div>
      </div>
    </div>
  );
}
