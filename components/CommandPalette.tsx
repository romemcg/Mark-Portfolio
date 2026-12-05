"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { capabilities, caseStudies, projects, roles, site } from "@/content/data";

type Cmd = { group: string; label: string; hint: string; href: string; keys: string; hard?: boolean };
const pages: [string, string, string][] = [
  ["Recruiter view", "/recruiter/", "hire cv resume summary qualifications"],
  ["For hiring managers", "/hiring-manager/", "decisions results"], ["For technical leaders", "/technical/", "architecture engineering"], ["Product lab", "/lab/", "demo iot vehicle maintenance prioritisation"], ["Evidence library", "/evidence/", "prd roadmap raid documentation"],
  ["Home", "/", "start"], ["Projects", "/projects/", "work products"], ["Case studies", "/case-studies/", "decisions"],
  ["Career timeline", "/career/", "experience history"], ["About", "/about/", "story"], ["Now", "/now/", "learning building"],
  ["Recommendations", "/recommendations/", "references testimonials"], ["Contact", "/contact/", "email phone"],
];
const commands: Cmd[] = [
  { group: "Actions", label: "Download CV (PDF)", hint: "PDF", href: "/Mark-Gomez-CV.pdf", keys: "resume cv download", hard: true },
  { group: "Actions", label: "Download one pager (PDF)", hint: "PDF", href: "/Mark-Gomez-One-Pager.pdf", keys: "summary download", hard: true },
  { group: "Actions", label: "Email Mark", hint: site.email, href: `mailto:${site.email}`, keys: "contact hire mail", hard: true },
  ...pages.map(([label, href, keys]) => ({ group: "Pages", label, hint: "Page", href, keys })),
  { group: "Case studies", label: "From physical assets to autonomous operations", hint: "Interactive", href: "/case-study/", keys: "digital twin building iot", hard: true },
  ...caseStudies.map((c) => ({ group: "Case studies", label: c.title, hint: c.category, href: `/case-studies/${c.slug}/`, keys: `${c.blurb} ${c.context}` })),
  ...projects.map((p) => ({ group: "Projects", label: p.name, hint: p.type, href: `/projects/${p.slug}/`, keys: `${p.blurb} ${p.tech.join(" ")}` })),
  ...roles.map((r) => ({ group: "Experience", label: r.company, hint: r.dates, href: "/career/", keys: `${r.title} ${r.bullets.join(" ")} ${r.tools.join(" ")}` })),
  ...capabilities.map((c) => ({ group: "Capabilities", label: c.name, hint: c.short, href: "/#ecosystem", keys: c.evidence.join(" ") })),
];

export const openPalette = () => window.dispatchEvent(new Event("open-palette"));

export function CommandPalette() {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return commands.filter((c) => c.group === "Actions" || c.group === "Pages");
    const hit = (c: Cmd) => { const hay = `${c.label} ${c.hint} ${c.keys}`.toLowerCase(); return words.every((w) => hay.includes(w)); };
    const inLabel = (c: Cmd) => (words.every((w) => c.label.toLowerCase().includes(w)) ? 0 : 1);
    return commands.filter(hit).sort((a, b) => inLabel(a) - inLabel(b)).slice(0, 14);
  }, [q]);
  useEffect(() => {
    const open = () => { if (!ref.current?.open) { setQ(""); setSel(0); ref.current?.showModal(); } };
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (ref.current?.open) ref.current.close(); else open(); } };
    window.addEventListener("open-palette", open); window.addEventListener("keydown", key);
    return () => { window.removeEventListener("open-palette", open); window.removeEventListener("keydown", key); };
  }, []);
  useEffect(() => { document.getElementById(`cmd-${sel}`)?.scrollIntoView({ block: "nearest" }); }, [sel]);
  const go = (c?: Cmd) => {
    if (!c) return;
    ref.current?.close();
    if (c.hard) window.location.assign(c.href); else router.push(c.href);
  };
  return (
    <dialog ref={ref} className="cmdk" aria-label="Search this site" onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      <div className="flex items-center gap-3 border-b border-line/10 px-4">
        <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} placeholder="Search projects, skills, experience. Try “digital twin”"
          role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-activedescendant={list.length ? `cmd-${sel}` : undefined} aria-label="Search"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(list.length - 1, s + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            if (e.key === "Enter") { e.preventDefault(); go(list[sel]); }
          }}
          className="min-w-0 flex-1 bg-transparent py-4 text-base outline-none placeholder:text-soft/70" />
        <button onClick={() => ref.current?.close()} className="chip">Esc</button>
      </div>
      <ul id="cmd-list" role="listbox" className="overflow-y-auto p-2">
        {list.map((c, i) => (
          <li key={c.group + c.label} role="presentation">
            {(i === 0 || list[i - 1].group !== c.group) && <p className="mono px-3 pb-1 pt-3 text-[.65rem] uppercase tracking-[.18em] text-soft">{c.group}</p>}
            <button id={`cmd-${i}`} role="option" aria-selected={i === sel} onMouseMove={() => setSel(i)} onClick={() => go(c)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left ${i === sel ? "bg-accent/15" : ""}`}>
              <span className="text-sm font-medium">{c.label}</span><span className="max-w-[45%] truncate text-xs text-soft">{c.hint}</span>
            </button>
          </li>
        ))}
        {!list.length && <li className="p-6 text-center text-sm text-soft">No matches. Try IoT, Aldar or AI.</li>}
      </ul>
    </dialog>
  );
}
