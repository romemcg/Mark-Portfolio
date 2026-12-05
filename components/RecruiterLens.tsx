"use client";
import { useState } from "react";
import { recruiter } from "@/content/data";

const lenses = [
  { id: "product", label: "Product", strengths: "Product Strategy and Ownership", projects: ["Disrupt-X Enterprise IoT platform", "Aldar Smart City Blueprint", "Miral Smart Destination"] },
  { id: "ai", label: "AI and platforms", strengths: "AI and Connected Platforms", projects: ["Disrupt-X Enterprise IoT platform", "Miral Smart Destination", "Dubai Municipality wastewater"] },
  { id: "delivery", label: "Delivery", strengths: "Technical Delivery and Integration", projects: ["Disrupt-X connected platform delivery", "Project Nexus Command & Control Centre", "Saadiyat and Mamsha smart parking"] },
  { id: "pmo", label: "PMO and governance", strengths: "Programme and Delivery Governance", projects: ["Aldar Smart City Blueprint", "Project Nexus Command & Control Centre", "Saadiyat and Mamsha smart parking"] },
];

export function RecruiterLens() {
  const [id, setId] = useState("product");
  const l = lenses.find((x) => x.id === id)!;
  const s = recruiter.strengths.find((g) => g.group === l.strengths)!;
  return (
    <div className="glass rounded-[24px] p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="display text-2xl">What are you hiring for?</h2>
        <div className="seg" role="group" aria-label="Role focus">{lenses.map((x) => <button key={x.id} aria-pressed={id === x.id} onClick={() => setId(x.id)}>{x.label}</button>)}</div>
      </div>
      <div aria-live="polite">
        <div className="mt-5 flex flex-wrap gap-1.5">{s.items.map((i) => <span key={i} className="chip !text-ink">{i}</span>)}</div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {l.projects.map((n) => { const p = recruiter.projects.find((x) => x.name === n)!; return (
            <article key={n} className="card p-4"><p className="mono text-[.65rem] uppercase tracking-widest text-accent">{p.org} · {p.status}</p><h3 className="mt-2 font-semibold leading-snug">{p.name}</h3><p className="mt-2 text-sm leading-relaxed text-soft">{p.what}</p></article>
          ); })}
        </div>
      </div>
    </div>
  );
}
