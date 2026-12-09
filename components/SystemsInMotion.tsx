"use client";
import { useState } from "react";

type Node = { id: string; x: number; y: number; label: string; sub?: string };
type Scene = { id: string; tab: string; title: string; caption: string; nodes: Node[]; edges: [string, string][] };

export const scenes: Scene[] = [
  { id: "iot", tab: "IoT to cloud", title: "Device to cloud to decision", caption: "Sensor readings travel through a gateway to a platform, where rules and models turn data into alerts and dashboards.",
    nodes: [{ id: "a", x: 70, y: 70, label: "Sensors", sub: "meters, gates, air" }, { id: "b", x: 70, y: 190, label: "Edge gateway", sub: "filter, buffer" }, { id: "c", x: 300, y: 130, label: "IoT platform", sub: "ingest, rules" }, { id: "d", x: 530, y: 70, label: "Analytics", sub: "anomaly models" }, { id: "e", x: 530, y: 190, label: "Operations", sub: "alerts, tickets" }],
    edges: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"]] },
  { id: "robot", tab: "Robot to enterprise", title: "Service robot inside enterprise systems", caption: "The robot is a managed fleet member. Elevators, room status and tasks come from the hotel's own systems.",
    nodes: [{ id: "a", x: 70, y: 130, label: "Task request", sub: "guest or staff" }, { id: "b", x: 250, y: 60, label: "Control tower", sub: "dispatch, state" }, { id: "c", x: 250, y: 200, label: "PMS, GRMS, BMS", sub: "rooms, plant" }, { id: "d", x: 450, y: 60, label: "Robot", sub: "navigate, deliver" }, { id: "e", x: 450, y: 200, label: "Elevator, doors", sub: "access control" }],
    edges: [["a", "b"], ["b", "c"], ["b", "d"], ["d", "e"]] },
  { id: "hospitality", tab: "Hospitality", title: "Hospitality orchestration", caption: "Guest events drive room comfort, robot service, energy modes and maintenance tickets from one operational view.",
    nodes: [{ id: "a", x: 70, y: 130, label: "Guest events", sub: "check in, requests" }, { id: "b", x: 250, y: 130, label: "TacOS", sub: "control tower" }, { id: "c", x: 450, y: 50, label: "Room automation", sub: "HVAC, lighting" }, { id: "d", x: 450, y: 130, label: "Service robots", sub: "delivery, concierge" }, { id: "e", x: 450, y: 210, label: "Energy and FM", sub: "tickets" }],
    edges: [["a", "b"], ["b", "c"], ["b", "d"], ["b", "e"]] },
  { id: "home", tab: "Smart home", title: "Smart home as one system", caption: "Devices from several vendors sit behind one hub and one resident experience, with local fallback if the cloud drops.",
    nodes: [{ id: "a", x: 70, y: 70, label: "Lighting, climate", sub: "devices" }, { id: "b", x: 70, y: 190, label: "Access, security", sub: "devices" }, { id: "c", x: 300, y: 130, label: "Home hub", sub: "local rules" }, { id: "d", x: 530, y: 70, label: "Resident app", sub: "scenes, alerts" }, { id: "e", x: 530, y: 190, label: "Community platform", sub: "services, energy" }],
    edges: [["a", "c"], ["b", "c"], ["c", "d"], ["c", "e"]] },
  { id: "parking", tab: "ANPR parking", title: "ANPR smart parking", caption: "Cameras read plates, the platform matches permits and payments, and the gate and guidance signs respond.",
    nodes: [{ id: "a", x: 70, y: 130, label: "ANPR camera", sub: "plate read" }, { id: "b", x: 250, y: 130, label: "Parking platform", sub: "permit, session" }, { id: "c", x: 450, y: 50, label: "Barrier gate", sub: "open or hold" }, { id: "d", x: 450, y: 130, label: "Payment", sub: "tariff, receipt" }, { id: "e", x: 450, y: 210, label: "Occupancy", sub: "guidance, reports" }],
    edges: [["a", "b"], ["b", "c"], ["b", "d"], ["b", "e"]] },
  { id: "maintenance", tab: "Predictive maintenance", title: "Predictive maintenance", caption: "Vibration and temperature trends feed a deterioration model, which ranks assets by risk so crews fix the right thing first.",
    nodes: [{ id: "a", x: 70, y: 130, label: "Asset sensors", sub: "vibration, heat" }, { id: "b", x: 250, y: 130, label: "Condition data", sub: "baseline, trend" }, { id: "c", x: 430, y: 130, label: "Risk model", sub: "remaining life" }, { id: "d", x: 590, y: 70, label: "Work order", sub: "priority" }, { id: "e", x: 590, y: 200, label: "Crew", sub: "inspect, repair" }],
    edges: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"]] },
  { id: "wastewater", tab: "Digital twin", title: "Infrastructure digital twin", caption: "Flow, structure and gas sensors update a live model of the network, so operators see risk before a fault becomes an emergency.",
    nodes: [{ id: "a", x: 70, y: 70, label: "Flow, level", sub: "ultrasonic" }, { id: "b", x: 70, y: 190, label: "Structure, gas", sub: "strain, fibre" }, { id: "c", x: 300, y: 130, label: "Digital twin", sub: "live network model" }, { id: "d", x: 530, y: 70, label: "Alarm correlation", sub: "events" }, { id: "e", x: 530, y: 190, label: "Maintenance plan", sub: "risk ranked" }],
    edges: [["a", "c"], ["b", "c"], ["c", "d"], ["c", "e"]] },
];

export function Scene({ scene }: { scene: Scene }) {
  const by = Object.fromEntries(scene.nodes.map((n) => [n.id, n]));
  return (
    <figure className="m-0">
      <svg viewBox="0 0 640 260" role="img" aria-label={`${scene.title}. ${scene.caption}`} className="h-auto w-full">
        <style>{`@media (prefers-reduced-motion: reduce){.sim-dot{display:none}}`}</style>
        {scene.edges.map(([f, t], i) => {
          const a = by[f], b = by[t]; const d = `M${a.x} ${a.y} L${b.x} ${b.y}`;
          return (<g key={f + t}><path d={d} stroke="#C9D3E6" strokeWidth="2" fill="none" />
            {[0, 1].map((k) => (<circle key={k} className="sim-dot" r="4.5" fill="#185CD6"><animateMotion dur="3.2s" begin={`${i * 0.5 + k * 1.6}s`} repeatCount="indefinite" path={d} /></circle>))}</g>);
        })}
        {scene.nodes.map((n) => (
          <g key={n.id}><rect x={n.x - 68} y={n.y - 24} width="136" height="48" rx="12" fill="#EDF1F8" stroke="#C9D3E6" />
            <text x={n.x} y={n.y - 3} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#0D1628">{n.label}</text>
            {n.sub && <text x={n.x} y={n.y + 13} textAnchor="middle" fontSize="10.5" fill="#4A5876">{n.sub}</text>}</g>
        ))}
      </svg>
      <figcaption className="mt-2 text-xs text-soft">Illustrative architecture. Not a depiction of any client system.</figcaption>
    </figure>
  );
}

export default function SystemsInMotion({ only }: { only?: string }) {
  const list = only ? scenes.filter((s) => s.id === only) : scenes;
  const [i, setI] = useState(0);
  const s = list[Math.min(i, list.length - 1)];
  if (!s) return null;
  return (
    <section aria-label="Systems in motion" className="mt-8">
      <h2 className="display text-2xl">{only ? "How it works" : "Systems in motion"}</h2>
      {!only && (
        <div role="tablist" aria-label="Scenes" className="mt-4 flex flex-wrap gap-2">
          {list.map((x, k) => (
            <button key={x.id} role="tab" aria-selected={k === i} onClick={() => setI(k)} className={`chip ${k === i ? "!bg-accent !text-white" : ""}`}>{x.tab}</button>
          ))}
        </div>
      )}
      <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
      <p className="mt-1 max-w-2xl text-soft">{s.caption}</p>
      <div className="card mt-4 p-4"><Scene scene={s} /></div>
    </section>
  );
}
