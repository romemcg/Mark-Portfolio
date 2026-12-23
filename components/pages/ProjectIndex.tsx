"use client";
import Link from "next/link";
import { useState } from "react";
import { projects, disruptxProjects, type Project } from "@/content/data";
import { projectLevel } from "@/content/recruiting";
import { projectVisual } from "@/content/visuals";
import { Frame } from "./Frame";

const top = projects.filter((p) => !p.parent);

function status(p: Project) { return p.status ?? projectLevel[p.slug]; }

export function ProjectIndex() {
  const [type, setType] = useState("All");
  const list = top.filter((p) => type === "All" || p.type === type);
  const shown = list.filter((p) => projectVisual[p.slug]);
  const plain = list.filter((p) => !projectVisual[p.slug]);
  return (
    <div className="wrap">
      <div className="px-filter" role="group" aria-label="Filter projects">
        {["All", "Personal", "Professional"].map((t) => (
          <button key={t} onClick={() => setType(t)} aria-pressed={type === t}>{t}<sup>{t === "All" ? top.length : top.filter((p) => p.type === t).length}</sup></button>
        ))}
      </div>
      <ol className="px-list">
        {shown.map((p, i) => (
          <li key={p.slug} className="px-item">
            <Link href={`/projects/${p.slug}/`} className="px-link">
              <Frame visual={projectVisual[p.slug]} eager={i === 0} />
              <span className="px-meta">{p.type} Project · {status(p)} · {p.period}</span>
              <h2>{p.name}</h2>
              <p>{p.blurb}</p>
            </Link>
            {p.slug === "disrupt-x-iot-platforms" && (
              <ul className="px-sites" aria-label="Disrupt-X site projects">
                {disruptxProjects.map((s) => <li key={s.slug}><Link href={`/projects/${s.slug}/`}><b>{s.name}</b><span>{s.scope}</span></Link></li>)}
              </ul>
            )}
          </li>
        ))}
      </ol>
      {plain.length > 0 && (
        <ul className="px-rows" aria-label="More work">
          {plain.map((p) => (
            <li key={p.slug}><Link href={`/projects/${p.slug}/`}><h2>{p.name}</h2><span>{p.type} Project · {status(p)} · {p.period}</span><p>{p.blurb}</p></Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}
