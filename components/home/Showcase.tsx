import Link from "next/link";
import { caseStudies } from "@/content/data";
import { Reveal } from "../Reveal";

const picks = ["smart-city-solution-blueprint", "ai-that-cannot-invent"];

export function Showcase() {
  return (
    <div className="mt-10 grid gap-4 lg:grid-cols-2">
      <Reveal className="lg:col-span-2">
        <a href="/case-study/" className="card group grid overflow-hidden md:grid-cols-2">
          <div className="p-7 md:p-10">
            <p className="mono text-[.68rem] uppercase tracking-widest text-accent">Interactive · Digital twin</p>
            <h3 className="display mt-3 text-3xl md:text-4xl">From physical assets to autonomous operations</h3>
            <p className="mt-4 leading-relaxed text-soft">One building followed from sensors to telemetry, context, anomaly detection, supervised decisions and a simulated scenario.</p>
            <span className="btn btn-accent mt-7">Enter the building <span aria-hidden className="transition group-hover:translate-x-1">→</span></span>
          </div>
          <svg viewBox="0 0 400 300" className="h-full min-h-[220px] w-full border-t border-line/10 md:border-l md:border-t-0" aria-hidden>
            {[0, 1, 2, 3, 4].map((f) => { const y = 215 - f * 38; return (
              <g key={f}>
                <path d={`M200 ${y - 40}L310 ${y}L200 ${y + 40}L90 ${y}Z`} fill={f === 3 ? "rgb(96 165 250 / .28)" : "rgb(96 165 250 / .05)"} stroke="rgb(148 184 255 / .5)" />
                <circle cx={140 + f * 31} cy={y + (f % 2 ? 8 : -6)} r="3.5" fill="rgb(var(--signal))" />
              </g>); })}
            <path className="flowline" d="M171 69C260 20 330 60 355 40" fill="none" stroke="rgb(var(--signal))" />
            <text x="355" y="28" textAnchor="end" className="mono" fontSize="12" fill="rgb(var(--soft))">telemetry</text>
          </svg>
        </a>
      </Reveal>
      {picks.map((s, i) => { const c = caseStudies.find((x) => x.slug === s)!; return (
        <Reveal key={s} delay={i * 0.08}>
          <article className="card group relative flex h-full flex-col p-7">
            <p className="mono text-[.68rem] uppercase tracking-widest text-accent">{c.category}</p>
            <h3 className="display mt-3 text-2xl md:text-3xl"><Link href={`/case-studies/${c.slug}/`} className="after:absolute after:inset-0">{c.title}</Link></h3>
            <p className="mt-3 flex-1 leading-relaxed text-soft">{c.blurb}</p>
            <ol className="mt-6 flex flex-wrap gap-1.5">{c.flow.map((f, k) => <li key={f} className="chip"><span className="mono mr-1.5 text-accent">{k + 1}</span>{f}</li>)}</ol>
          </article>
        </Reveal>
      ); })}
    </div>
  );
}
