import type { Metadata } from "next";
import { CaseDeck, type CaseSlide } from "@/components/showcase/CaseDeck";
import { Drop } from "@/components/showcase/Drop";
import { caseLevel } from "@/content/recruiting";
import { caseStudies } from "@/content/data";
import { caseVisual } from "@/content/visuals";

export const metadata: Metadata = { title: "Case Studies", description: "How I think: problems, decisions and trade-offs, with demonstrated outcomes kept separate from hypotheses.", alternates: { canonical: "/case-studies/" } };

const art: Record<string, string> = { "smart-education-smart-cities": "smart-education", "live-aldar-app-review": "app-review", "ai-maintenance-queue": "maintenance", "ai-resident-services": "resident", "ai-manufacturing-experiments": "manufacturing", "ai-menu-to-meal": "menu" };
const short: Record<string, string> = { "smart-city-solution-blueprint": "Blueprint", "smart-education-smart-cities": "Education", "live-aldar-app-review": "App review", "personal-execution-system": "Execution", "ai-that-cannot-invent": "Honest AI", "ai-maintenance-queue": "Maintenance", "ai-resident-services": "Residents", "ai-manufacturing-experiments": "Experiments", "ai-menu-to-meal": "Menu to meal" };

export default function CaseStudies() {
  const cases: CaseSlide[] = [
    { href: "/case-study/", short: "Digital twin", meta: "Concept · Digital twin", title: "From physical assets to autonomous operations", blurb: "An interactive walkthrough of how a building becomes a decision support system, from fragmented data to a supervised closed loop.", flow: ["Physical assets", "Telemetry", "Context", "Anomaly", "Supervised decision"], img: "/img/art/digital-twin.webp", alt: "Layered digital twin model with a flagged anomaly", note: "Illustrative concept" },
    ...caseStudies.map((c) => {
      const v = caseVisual[c.slug];
      return { href: `/case-studies/${c.slug}/`, short: short[c.slug] ?? c.title, meta: `${caseLevel[c.slug]} · ${c.category}`, title: c.title, blurb: c.blurb, flow: c.flow, decision: c.decisions[0], img: v?.src ?? `/img/art/${art[c.slug]}.webp`, alt: v?.alt ?? `Illustration for ${c.title}`, note: v?.note ?? "Illustrative, not a system capture" };
    }),
  ];
  return (
    <>
      <header className="wrap work-head">
        <h1><Drop className="work-big" text="How I think" /></h1>
        <p>The problem, the call that was made and what it rested on. Delivered work and concepts are marked apart.</p>
      </header>
      <CaseDeck cases={cases} />
    </>
  );
}
