"use client";
import { BigMe } from "./BigMe";
import { useRef, useState } from "react";
import { site } from "@/content/data";
import { Drop } from "./Drop";

// The closing screen: moving words, a button that leans towards the pointer, and every way to reach me.
const bands = [["Product roles", "Collaboration", "Project ideas", "Smart cities", "AI products"], ["Say hello", "Let’s build", "Email me", "Coffee chat", "Let’s talk"]];

export function ContactFinale() {
  const orb = useRef<HTMLAnchorElement>(null);
  const [copied, setCopied] = useState(false);
  const lean = (e: React.PointerEvent<HTMLElement>) => {
    const b = orb.current;
    if (!b || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.05}px ${(e.clientY - r.top - r.height / 2) * 0.08}px`;
  };
  const copy = () => navigator.clipboard?.writeText(site.email).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  const ways = [["LinkedIn", site.linkedin], ["GitHub", site.github], [site.phoneDisplay, `tel:${site.phone}`], ["Save my contact", "/mark-gomez.vcf"]];
  return (
    <>
      <section className="fin" onPointerMove={lean}>
        <p className="eyebrow">Contact</p>
        <BigMe wave />
        <Drop as="h1" className="fin-h" text="Let’s talk." />
        <p className="fin-lead">Product roles, collaboration or a project idea. The fastest way to reach me is email.</p>
        <div className="fin-orb">
          <i aria-hidden /><i aria-hidden /><i aria-hidden />
          <a ref={orb} href={`mailto:${site.email}`}>Email me <span aria-hidden>↗</span></a>
        </div>
        <p className="fin-mail"><a href={`mailto:${site.email}`}>{site.email}</a><button type="button" onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy"}</button></p>
      </section>
      <div className="fin-bands" aria-hidden>
        {bands.map((words, k) => <div key={k} className={k ? "back" : ""}>{[0, 1].map((c) => <span key={c}>{words.map((w) => <b key={w}>{w}</b>)}</span>)}</div>)}
      </div>
      <ul className="wrap fin-ways">{ways.map(([t, h]) => <li key={h}><a href={h} {...(h.endsWith(".vcf") ? { download: "Mark-Gomez.vcf" } : {})}>{t}<span aria-hidden>→</span></a></li>)}</ul>
    </>
  );
}
