import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { AudienceNav } from "@/components/AudienceNav";
import { Maturity } from "@/components/Maturity";
import { HireCta } from "@/components/HireCta";
import { SectionHead } from "@/components/home/SectionHead";
import { PlatformStack } from "@/components/home/PlatformStack";
import SystemsInMotion from "@/components/SystemsInMotion";
import type { Level } from "@/content/recruiting";

export const metadata: Metadata = { title: "For technical leaders", description: "IoT integration, digital twins, data flows and personal builds by Mark Jerome Gomez, a licensed electronics engineer and technical product manager.", alternates: { canonical: "/technical/" } };

const builds: { name: string; level: Level; fact: string; stack: string; href: string }[] = [
  { name: "LIKARO", level: "In development", fact: "252 unit tests and 27 browser tests pass. One shared model drives devices, faults, costs and the dashboards.", stack: "React Three Fiber, Next.js, TypeScript, Zustand, Vitest, Playwright", href: "/projects/likaro/" },
  { name: "LIFE OS", level: "Prototype", fact: "21 unit tests covering ages, dates, recurrence, runway, debt repayment and planner capacity.", stack: "Local first MVP, built with AI assisted development", href: "/case-studies/personal-execution-system/" },
  { name: "CareerOS", level: "In development", fact: "Verified fact rules are built and tested, so generated CVs cannot add claims.", stack: "Local desktop app with human approval", href: "/case-studies/ai-that-cannot-invent/" },
  { name: "Intelligent building study", level: "Concept", fact: "Interactive walkthrough from physical assets to a supervised closed loop.", stack: "Information model, integration and operational workflows in 3D", href: "/case-study/" },
];
const integration = [
  ["Connectivity", "LoRaWAN, NB-IoT, Sigfox, BLE and cellular, through structured integration and UAT at Disrupt-X."],
  ["Integration", "Requirements across IoT devices, gateways, APIs, data services, digital twins, dashboards and applications at Terminus."],
  ["Operations", "Smart parking, building intelligence, predictive maintenance and Command and Control Centre work at Aldar, with Siemens, ID Cube and Parkonic."],
  ["Engineering base", "BS Electronics Engineering and Registered Electronics Engineer. Component development to mass production at Samsung."],
];

export default function Technical() {
  return (
    <>
      <PageHeader eyebrow="Technical leadership view" title="Product decisions that survive integration." intro="Where I have worked in the stack, what I built myself, and how it was checked." />
      <AudienceNav on="technical" />
      <section className="wrap grid gap-4 py-10 md:grid-cols-2">
        {integration.map(([k, v]) => <div key={k} className="card p-6"><h2 className="display text-xl">{k}</h2><p className="mt-2 text-sm leading-relaxed text-soft">{v}</p></div>)}
      </section>
      <section className="wrap sec"><SectionHead eyebrow="Reference model" title="Sensor to decision, layer by layer." lead="Switch to technical detail." /><PlatformStack /></section>
      <section className="wrap sec"><SystemsInMotion /></section>
      <section className="wrap sec">
        <SectionHead eyebrow="Own builds" title="What I built and how far it has got." />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {builds.map((b) => <Link key={b.name} href={b.href} className="card block p-6"><Maturity level={b.level} /><h3 className="display mt-3 text-2xl">{b.name}</h3><p className="mt-2 text-sm leading-relaxed">{b.fact}</p><p className="mono mt-3 text-xs text-soft">{b.stack}</p></Link>)}
        </div>
        <div className="mt-6 flex flex-wrap gap-3"><Link href="/lab/" className="btn btn-ghost">Try the product lab</Link><Link href="/projects/likaro/" className="btn btn-ghost">Read full product requirements</Link></div>
      </section>
      <HireCta />
    </>
  );
}
