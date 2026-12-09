"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { education, roles } from "@/content/data";
import { Logo } from "./Logo";

const START = 2015.4, END = 2027;
const x = (y: number) => ((y - START) / (END - START)) * 100;
const m = (year: number, month: number) => year + (month - 1) / 12;
type Bar = { id: string; label: string; from: number; to: number };
const lanes: { name: string; bars: Bar[] }[] = [
  { name: "Work", bars: [
    { id: "samsung", label: "Samsung", from: m(2020, 7), to: m(2023, 3) },
    { id: "disruptx", label: "Disrupt-X", from: m(2023, 3), to: m(2024, 10) },
    { id: "aldar", label: "Aldar", from: m(2024, 10), to: m(2025, 10) },
    { id: "terminus", label: "Terminus", from: m(2025, 10), to: m(2026, 10) },
  ] },
  { name: "Study", bars: [
    { id: "ub", label: "BS Electronics", from: m(2015, 6), to: m(2020, 8) },
    { id: "pcu", label: "MBA", from: m(2024, 4), to: m(2025, 11) },
  ] },
  { name: "Freelance", bars: [{ id: "northmark", label: "northmark", from: m(2026, 10), to: END }] },
];
const extra: Record<string, { company: string; title: string; dates: string; summary: string }> = {
  ub: { company: education[1].school, title: education[1].what, dates: "2015 to 2020", summary: "The engineering foundation. Licensed Electronics Engineer in April 2022." },
  pcu: { company: education[0].school, title: education[0].what, dates: "2024 to 2025", summary: "Strategy, finance, operations and entrepreneurship, studied alongside full time work." },
  northmark: { company: "northmark", title: "Senior Consultant, AI & Digital Products (freelance)", dates: "Oct 2026 to present", summary: "Independent consulting, not full time employment." },
};
const order = ["ub", "samsung", "disruptx", "pcu", "aldar", "terminus", "northmark"];

export function CareerJourney() {
  const [on, setOn] = useState("terminus");
  const role = roles.find((r) => r.id === on);
  const info = role ?? extra[on];
  const step = (d: number) => setOn(order[(order.indexOf(on) + d + order.length) % order.length]);
  return (
    <div className="glass rounded-[24px] p-3 md:p-6">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:hidden" role="group" aria-label="Career chapters">
        {order.map((id) => { const b = lanes.flatMap((l) => l.bars).find((q) => q.id === id)!; return (
          <button key={id} onClick={() => setOn(id)} aria-pressed={on === id} className={`flex min-h-11 items-center justify-center rounded-xl border px-3 text-center text-sm font-semibold transition-colors ${on === id ? "border-accent bg-accent text-onaccent" : "border-accent/30 bg-accent/15"}`}>{b.label}</button>
        ); })}
      </div>
      <div className="hidden pb-2 md:block">
        <div>
          {lanes.map((l) => (
            <div key={l.name} className="grid grid-cols-[5.5rem_1fr] items-center gap-2 py-1.5">
              <span className="mono text-[.65rem] uppercase tracking-widest text-soft">{l.name}</span>
              <div className="relative h-11 rounded-lg bg-ink/[.03]">
                {l.bars.map((b) => (
                  <motion.button key={b.id} onClick={() => setOn(b.id)} aria-pressed={on === b.id} aria-label={`${b.label}, ${(roles.find((r) => r.id === b.id) ?? extra[b.id]).dates}`}
                    initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: order.indexOf(b.id) * 0.09 }}
                    style={{ left: `${x(b.from)}%`, width: `${x(b.to) - x(b.from) - 0.35}%`, transformOrigin: "left" }}
                    className={`absolute inset-y-1 flex items-center justify-center overflow-hidden whitespace-nowrap rounded-md border px-1 text-center text-xs font-semibold transition-colors ${on === b.id ? "border-accent bg-accent text-onaccent" : "border-accent/30 bg-accent/15 hover:bg-accent/30"}`}>
                    {x(b.to) - x(b.from) > 6 ? <span className="truncate">{b.label}</span> : <span className="sr-only">{b.label}</span>}
                  </motion.button>
                ))}
                {l.bars.filter((b) => x(b.to) - x(b.from) <= 6).map((b) => <span key={b.id} aria-hidden className="pointer-events-none absolute inset-y-0 flex items-center text-xs font-semibold text-soft" style={{ right: `${100 - x(b.from) + 0.8}%` }}>{b.label}</span>)}
              </div>
            </div>
          ))}
          <div className="grid grid-cols-[5.5rem_1fr] gap-2" aria-hidden><span /><div className="relative h-5">{[2016, 2018, 2020, 2022, 2024, 2026].map((y) => <span key={y} className="mono absolute text-[.65rem] text-soft" style={{ left: `${x(y)}%` }}>{y}</span>)}</div></div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-soft md:hidden">Tap a chapter above, or use the arrows.</p>
      <AnimatePresence mode="wait">
        <motion.article key={on} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="card mt-4 p-5 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="hidden sm:block"><Logo id={on} name={info.company} size={48} /></span>
              <div><p className="mono text-[.68rem] uppercase tracking-widest text-accent">{info.dates}</p><h3 className="display mt-1 text-2xl md:text-3xl">{info.company}</h3><p className="mt-1 font-medium">{info.title}</p>{role?.earlier && <p className="text-sm text-soft">{role.earlier}</p>}</div>
            </div>
            <div className="flex gap-2"><button className="btn btn-ghost" onClick={() => step(-1)} aria-label="Previous chapter">←</button><button className="btn btn-ghost" onClick={() => step(1)} aria-label="Next chapter">→</button></div>
          </div>
          <p className="mt-4 max-w-3xl leading-relaxed text-soft">{info.summary}</p>
          {role && (
            <div className="mt-5 grid gap-6 border-t border-line/10 pt-5 lg:grid-cols-[1.7fr_1fr]">
              <ul className="prose-s">{role.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              <div>
                <p className="text-sm font-semibold">Tools and methods</p><div className="mt-2 flex flex-wrap gap-1.5">{role.tools.map((t) => <span key={t} className="chip">{t}</span>)}</div>
                <p className="mt-5 text-sm font-semibold">Transferable skills</p><ul className="mt-2 space-y-1 text-sm text-soft">{role.transferable.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
          )}
        </motion.article>
      </AnimatePresence>
    </div>
  );
}
