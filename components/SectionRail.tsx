"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Context aware navigation: lists the sections of the page being read (wide screens only) and tracks position.
export function SectionRail() {
  const path = usePathname();
  const [items, setItems] = useState<HTMLElement[]>([]);
  const [on, setOn] = useState(0);
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-rail]"));
    setItems(els);
    const scroll = () => { let k = 0; els.forEach((e, i) => { if (e.getBoundingClientRect().top < window.innerHeight * 0.4) k = i; }); setOn(k); };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, [path]);
  if (items.length < 3) return null;
  return (
    <nav aria-label="On this page" className="no-print fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 min-[1440px]:block">
      <ul className="w-40 space-y-1 rounded-xl border border-line/15 bg-card/95 px-3 py-2 shadow-lg">
        {items.map((e, i) => (
          <li key={i}><button onClick={() => e.scrollIntoView({ block: "start" })} aria-current={i === on ? "location" : undefined} className={`flex w-full items-center justify-end gap-2 py-1 text-right text-xs leading-tight transition ${i === on ? "text-ink" : "text-soft hover:text-ink"}`}>{e.dataset.rail}<span aria-hidden className={`h-px shrink-0 transition-all ${i === on ? "w-6 bg-accent" : "w-3 bg-line/30"}`} /></button></li>
        ))}
      </ul>
    </nav>
  );
}
