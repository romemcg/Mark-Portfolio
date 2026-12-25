"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { recruiter, roles } from "@/content/data";
import { CountUp } from "../CountUp";
import { Logo } from "../Logo";

const views = [
  { id: "aldar", tab: "Aldar Properties PJSC" },
  { id: "disruptx", tab: "Disrupt-X" },
  { id: "terminus", tab: "Terminus Group" },
  { id: "samsung", tab: "Samsung" },
];

function Gauge({ value, label }: { value: string; label: string }) {
  const pct = value.includes("%") ? parseInt(value.replace(/\D/g, ""), 10) : 100;
  return (
    <div className="card flex items-center gap-4 p-4">
      <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0 -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r="33" fill="none" stroke="rgb(148 184 255 / .13)" strokeWidth="6" />
        <motion.circle cx="40" cy="40" r="33" fill="none" stroke="rgb(var(--accent))" strokeWidth="6" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: pct / 100 }} viewport={{ once: true }} transition={{ duration: 1.3, ease: [0.2, 0.7, 0.2, 1] }} />
      </svg>
      <p><span className="display block text-3xl">{value.startsWith("AED") ? value : <CountUp value={value} />}</span><span className="mt-1 block text-sm leading-snug text-soft">{label}</span></p>
    </div>
  );
}

export function ImpactDashboard() {
  const [v, setV] = useState("aldar");
  const role = roles.find((r) => r.id === v)!;
  const name = views.find((x) => x.id === v)!.tab;
  const metrics = recruiter.impact.filter((m) => m.where === name);
  return (
    <div className="glass mt-10 rounded-[24px] p-3 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/10 pb-3">
        <div className="seg" role="group" aria-label="Choose an employer">
          {views.map((x) => <button key={x.id} aria-pressed={v === x.id} onClick={() => setV(x.id)}>{x.tab}</button>)}
        </div>
        <p className="mono flex items-center gap-2 text-[.68rem] uppercase tracking-widest text-soft"><span aria-hidden className="live-dot" />{role.dates}</p>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={v} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="grid gap-4 pt-4 lg:grid-cols-[1fr_1.15fr]">
          <div className="p-2">
            <Logo id={role.id} name={role.company} size={44} />
            <h3 className="display mt-4 text-2xl">{role.title}</h3>
            <p className="mt-3 leading-relaxed text-soft">{role.summary}</p>
            <Link href="/career/" className="mt-4 inline-block text-sm font-semibold text-accent">Full role detail →</Link>
          </div>
          {metrics.length ? (
            <div className="grid content-start gap-3 sm:grid-cols-2">{metrics.map((m) => <Gauge key={m.label} value={m.value} label={m.label} />)}</div>
          ) : (
            <ul className="grid content-start gap-3">{role.bullets.slice(0, 3).map((b) => <li key={b} className="card p-4 text-sm leading-relaxed">{b}</li>)}</ul>
          )}
        </motion.div>
      </AnimatePresence>
      <p className="px-2 pt-4 text-xs text-soft">{recruiter.impactNote}</p>
    </div>
  );
}
