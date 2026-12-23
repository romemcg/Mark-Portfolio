"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { projects } from "@/content/data";
import { projectLevel } from "@/content/recruiting";
import { projectVisual } from "@/content/visuals";

/* eslint-disable @next/next/no-img-element */
// Big cards in three colours slide over one another. Each covered card shrinks and dims,
// and its top edge stays in view, so the pile is plain to see.
export function ProjectStack({ type = "All" }: { type?: string }) {
  const list = projects.filter((p) => !p.parent && projectVisual[p.slug] && (type === "All" || p.type === type));
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = ref.current!; let raf = 0;
    const paint = () => {
      raf = 0;
      const cards = Array.from(ol.children) as HTMLElement[];
      // how far each card has been covered by the one after it, 0 to 1
      const cover = cards.map((c, i) => {
        const n = cards[i + 1];
        return n ? Math.min(1, Math.max(0, 1 - (n.offsetTop - c.offsetTop - 18) / c.offsetHeight)) : 0;
      });
      let depth = 0;
      for (let i = cards.length - 1; i >= 0; i--) {
        depth = cover[i] > 0 ? Math.min(3, cover[i] + (cover[i] > 0.98 ? depth : 0)) : 0;
        const card = cards[i].firstElementChild as HTMLElement;
        card.style.transform = `scale(${1 - depth * 0.045})`;
        card.style.setProperty("--dim", String(Math.min(0.6, depth * 0.28)));
      }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); ask();
    return () => { removeEventListener("scroll", ask); removeEventListener("resize", ask); cancelAnimationFrame(raf); };
  }, [type]);
  return (
    <ol ref={ref} className="stk">
      {list.map((p, i) => {
        const v = projectVisual[p.slug];
        return (
          <li key={p.slug} style={{ ["--k" as string]: Math.min(i, 3) }}>
            <Link href={`/projects/${p.slug}/`} className={`stk-card tone${i % 3}`}>
              <div className="stk-text">
                <p className="stk-top"><span>{String(i + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}</span><span>{p.type}</span></p>
                <h3 className="display">{p.name}</h3>
                <p className="stk-blurb">{p.blurb}</p>
                <ul>{p.tech.slice(0, 4).map((t) => <li key={t}>{t}</li>)}</ul>
                <p className="stk-end"><span><b>{p.status ?? projectLevel[p.slug]}</b>{p.period}</span><span className="stk-go">View project <i aria-hidden>→</i></span></p>
              </div>
              <figure className="smoke"><img src={v.src} alt={v.alt} loading={i ? "lazy" : "eager"} decoding="async" className={v.portrait ? "tall" : ""} /><figcaption>{v.note}</figcaption></figure>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
