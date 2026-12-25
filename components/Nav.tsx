"use client";
import { SoundControl } from "./SoundControl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useScroll } from "motion/react";
import { Wordmark } from "./Wordmark";
import { ThemeToggle } from "./ThemeToggle";
import { openPalette } from "./CommandPalette";

const links = [
  { href: "/projects/", label: "Projects" },
  { href: "/case-studies/", label: "Case Studies" },
  { href: "/career/", label: "Career" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

export function Nav() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  useEffect(() => setOpen(false), [path]);
  const search = (
    <button onClick={openPalette} aria-label="⌘K, search the site" className="nav-search flex h-10 items-center gap-2 rounded-xl border border-line/15 px-3 text-sm text-soft transition hover:border-accent hover:text-ink">
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
      <kbd className="mono hidden text-[.65rem] lg:inline">⌘K</kbd>
    </button>
  );
  return (
    <header className="sticky top-0 z-50 border-b border-line/10 bg-bg/70 backdrop-blur-xl">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Wordmark onClick={() => setOpen(false)} />
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => {
            const on = path.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined} className={`relative whitespace-nowrap rounded-lg px-2.5 py-2 text-sm transition hover:text-ink ${on ? "text-ink" : "text-soft"}`}>
                {l.label}
                {on && <motion.span layoutId="nav-on" aria-hidden className="absolute inset-x-2.5 -bottom-[13px] h-px bg-accent" />}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          {search}
          <span className="max-[479px]:hidden"><ThemeToggle /></span>
          <SoundControl />
          <Link href="/recruiter/" aria-current={path.startsWith("/recruiter") ? "page" : undefined} className="btn btn-accent hire whitespace-nowrap !min-h-0 !px-3.5 !py-2 !text-sm"><i aria-hidden /><span className="hidden min-[480px]:inline">Recruiter view</span><span className="min-[480px]:hidden">Hiring</span><b aria-hidden>→</b></Link>
          <button aria-expanded={open} aria-controls="mobile-nav" aria-label="Menu" onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-xl border border-line/20 lg:hidden">
            <span aria-hidden className="text-lg">{open ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="wrap grid max-h-[calc(100dvh-4rem)] gap-1 overflow-y-auto pb-4 lg:hidden">
          <div className="flex items-center justify-between rounded-xl px-3 py-2 text-lg min-[480px]:hidden">Theme <ThemeToggle /></div>
          {path === "/" && <div className="flex flex-wrap gap-2 border-b border-line/10 pb-3 md:hidden">
            {[["expertise", "What I do"], ["journey", "Journey"], ["work", "Projects"], ["voices", "Recommendations"], ["talk", "Contact"]].map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="chip !py-2">{label}</a>)}
          </div>}
          {[{ href: "/", label: "Home" }, ...links, { href: "/hiring-manager/", label: "For hiring managers" }, { href: "/technical/", label: "For technical leaders" }, { href: "/lab/", label: "Product lab" }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-lg hover:bg-ink/10">{l.label}</Link>
          ))}
        </nav>
      )}
      <motion.div aria-hidden className="progress" style={{ scaleX: scrollYProgress }} />
    </header>
  );
}
