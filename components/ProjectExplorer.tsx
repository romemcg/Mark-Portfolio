"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { projects, type Project } from "@/content/data";
import { Maturity } from "./Maturity";
import { projectLevel } from "@/content/recruiting";
import { ProjectCover } from "./ProjectCover";
import { TechIcon } from "./Icons";

export function ProjectExplorer() {
  const types = ["All", "Personal", "Professional"];
  const [type, setType] = useState("All");
  const statuses = ["All", ...Array.from(new Set(projects.map((p) => p.status).filter(Boolean) as string[]))];
  const [status, setStatus] = useState("All");
  const list = useMemo(() => projects.filter((p) => !p.parent && (type === "All" || p.type === type) && (status === "All" || p.status === status)), [type, status]);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="seg" role="group" aria-label="Filter by type">{types.map((t) => <button key={t} onClick={() => setType(t)} aria-pressed={type === t}>{t === "All" ? "All types" : t}</button>)}</div>
        <div className="seg" role="group" aria-label="Filter by status">{statuses.map((s) => <button key={s} onClick={() => setStatus(s)} aria-pressed={status === s}>{s === "All" ? "Any status" : s}</button>)}</div>
        <p className="mono text-xs text-soft" aria-live="polite">{list.length} shown</p>
      </div>
      <motion.div layout className="mt-8 grid gap-5 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {list.map((p) => <Card key={p.slug} p={p} />)}
        </AnimatePresence>
      </motion.div>
      {!list.length && <p className="mt-8 text-soft">Nothing matches both filters. Try another combination.</p>}
    </div>
  );
}

function Card({ p }: { p: Project }) {
  const tabs = ([["Overview", p.blurb], ["Problem", p.problem], ["My role", p.role], ["Result", p.results?.[0]]] as [string, string | undefined][]).filter((t): t is [string, string] => !!t[1]);
  const [tab, setTab] = useState("Overview");
  return (
    <motion.article layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.3 }} className="card shot-zoom group flex flex-col p-4 md:p-5">
      <Link href={`/projects/${p.slug}/`} tabIndex={-1} aria-hidden><ProjectCover index={projects.indexOf(p)} tech={p.tech} title={p.name} slug={p.slug} /></Link>
      <div className="mt-5 flex items-center justify-between gap-2"><Maturity level={projectLevel[p.slug]} /><span className="mono text-[.68rem] text-soft">{p.period}</span></div>
      <h2 className="display mt-4 text-2xl md:text-3xl"><Link href={`/projects/${p.slug}/`} className="hover:text-accent">{p.name}</Link></h2>
      {tabs.length > 1 && <div className="seg relative z-10 mt-4 self-start" role="group" aria-label={`${p.name} summary`}>{tabs.map(([t]) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className="!px-2.5 !py-1 !text-xs">{t}</button>)}</div>}
      <p className="mt-3 min-h-[6rem] flex-1 text-[.95rem] leading-relaxed text-soft">{tabs.find((t) => t[0] === tab)?.[1] ?? p.blurb}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">{p.tech.slice(0, 5).map((t) => <span key={t} className="chip gap-1.5"><TechIcon name={t} className="h-3 w-3" />{t}</span>)}</div>
      <Link href={`/projects/${p.slug}/`} className="relative z-10 mt-5 self-start text-sm font-semibold text-accent">Read the project <span aria-hidden className="inline-block transition group-hover:translate-x-1">→</span><span className="sr-only">: {p.name}</span></Link>
    </motion.article>
  );
}
