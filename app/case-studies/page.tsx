import type { Metadata } from "next";
import Link from "next/link";
import { PageOpen } from "@/components/pages/PageOpen";
import { Frame } from "@/components/pages/Frame";
import { caseLevel } from "@/content/recruiting";
import { caseStudies } from "@/content/data";
import { caseVisual } from "@/content/visuals";

export const metadata: Metadata = { title: "Case Studies", description: "How I think: problems, decisions and trade-offs, with demonstrated outcomes kept separate from hypotheses.", alternates: { canonical: "/case-studies/" } };

export default function CaseStudies() {
  return (
    <>
      <PageOpen eyebrow="Case studies" title="How I think." intro="The problem, the call that was made and what it rested on. Delivered work and concepts are marked apart." />
      <div className="wrap">
        <ol className="cs-list">
          <li className="cs-item">
            <Link href="/case-study/">
              <div className="cs-text"><span className="px-meta">Concept · Digital twin</span><h2>From physical assets to autonomous operations</h2><p>An interactive walkthrough of how a building becomes a decision support system, from fragmented data to a supervised closed loop.</p></div>
              <ol className="cs-path" aria-label="Path">{["Physical assets", "Telemetry", "Context", "Anomaly", "Supervised decision"].map((f) => <li key={f}>{f}</li>)}</ol>
            </Link>
          </li>
          {caseStudies.map((c) => (
            <li key={c.slug} className="cs-item">
              <Link href={`/case-studies/${c.slug}/`}>
                <div className="cs-text"><span className="px-meta">{caseLevel[c.slug]} · {c.category}</span><h2>{c.title}</h2><p>{c.blurb}</p></div>
                {caseVisual[c.slug] ? <Frame visual={caseVisual[c.slug]} /> : <ol className="cs-path" aria-label="Path">{c.flow.map((f) => <li key={f}>{f}</li>)}</ol>}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
