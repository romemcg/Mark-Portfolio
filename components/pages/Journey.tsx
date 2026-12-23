import Link from "next/link";
import { roles, education, projects, chapters, certs } from "@/content/data";
import { projectVisual } from "@/content/visuals";
import { Logo } from "@/components/Logo";
import { Frame } from "./Frame";

const work: Record<string, string[]> = {
  samsung: ["samsung-manufacturing-engineering"],
  disruptx: ["disrupt-x-iot-platforms", "disrupt-x-marketplace"],
  aldar: ["aldar-connected-communities"],
  terminus: ["terminus-presales-programmes"],
};
const words: Record<string, string | undefined> = { samsung: chapters.find((c) => c.id === "samsung")?.words, disruptx: chapters.find((c) => c.id === "uae")?.words };
const picture: Record<string, string> = { disruptx: "disrupt-x-iot-platforms", aldar: "aldar-connected-communities" };

export function Journey() {
  return (
    <div className="wrap">
      <ol className="jr">
        {[...roles].sort((a, b) => a.start - b.start).map((r) => (
          <li key={r.id} id={r.id} className="jr-item">
            <header className="jr-head">
              <Logo id={r.id} name={r.company} size={40} />
              <div><h2>{r.company}</h2><p className="jr-title">{r.title}<span> · {r.place}</span></p>{r.earlier && <p className="text-sm text-soft">{r.earlier}</p>}</div>
              <p className="jr-when">{r.dates}</p>
            </header>
            <div className="jr-body">
              <div>
              <p className="jr-sum">{r.summary}</p>
              {words[r.id] && <blockquote>&ldquo;{words[r.id]}&rdquo;</blockquote>}
              <ul className="jr-did">{r.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              <p className="jr-line"><b>Tools and methods</b> {r.tools.join(" · ")}</p>
              <p className="jr-line"><b>Transferable</b> {r.transferable.join(" · ")}</p>
              <p className="jr-links">{(work[r.id] ?? []).map((s) => { const p = projects.find((x) => x.slug === s); return p && <Link key={s} href={`/projects/${s}/`}>{p.name} <span aria-hidden>→</span></Link>; })}</p>
              </div>
              {picture[r.id] && <Frame visual={projectVisual[picture[r.id]]} />}
            </div>
          </li>
        ))}
        <li className="jr-item">
          <header className="jr-head"><span /><div><h2>northmark</h2><p className="jr-title">Senior Consultant, AI &amp; Digital Products (freelance)</p></div><p className="jr-when">Oct 2026 to present</p></header>
          <p className="jr-sum">Independent consulting, not full time employment.</p>
        </li>
      </ol>
      <section className="jr-quals" aria-labelledby="quals">
        <h2 id="quals">Qualifications.</h2>
        <ul>
          {education.map((e) => <li key={e.school}><Logo id={e.school.startsWith("Phil") ? "pcu" : "ub"} name={e.school} size={44} square /><div><b>{e.what}</b><span>{e.school} · {e.dates}</span></div></li>)}
        </ul>
        <ul className="jr-certs">{certs.map((c) => <li key={c}>{c}</li>)}</ul>
      </section>
    </div>
  );
}
