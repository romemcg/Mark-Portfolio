"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { projects } from "@/content/data";
import { projectVisual } from "@/content/visuals";

/* eslint-disable @next/next/no-img-element */
// Projects slide up and stack over one another; the one underneath eases back.
export function ProjectStack({ type = "All" }: { type?: string }) {
  const list = projects.filter((p) => !p.parent && projectVisual[p.slug] && (type === "All" || p.type === type));
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = ref.current!; let raf = 0;
    const paint = () => {
      raf = 0;
      const cards = Array.from(ol.children) as HTMLElement[];
      cards.forEach((c, i) => {
        const n = cards[i + 1];
        const o = n ? Math.min(1, Math.max(0, 1 - (n.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight)) : 0;
        c.style.transform = `scale(${1 - o * 0.05})`;
      });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener("scroll", ask, { passive: true });
    return () => { removeEventListener("scroll", ask); cancelAnimationFrame(raf); };
  }, [type]);
  return (
    <ol ref={ref} className="stack">
      {list.map((p, i) => {
        const v = projectVisual[p.slug];
        return (
          <li key={p.slug} className="stack-card" style={{ top: `calc(84px + ${i * 8}px)` }}>
            <Link href={`/projects/${p.slug}/`}>
              <div>
                <span className="eyebrow">{p.type} · {p.period}</span>
                <h3 className="display">{p.name}</h3>
                <p>{p.blurb}</p>
                <span className="btn btn-accent">View project <span aria-hidden>→</span></span>
              </div>
              <figure className="smoke"><img src={v.src} alt={v.alt} loading={i ? "lazy" : "eager"} decoding="async" /><figcaption>{v.note}</figcaption></figure>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
