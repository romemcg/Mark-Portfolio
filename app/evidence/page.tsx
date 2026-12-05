import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { FlowDiagram } from "@/components/FlowDiagram";
import { Maturity } from "@/components/Maturity";
import { HireCta } from "@/components/HireCta";
import { SectionHead } from "@/components/home/SectionHead";
import { projects } from "@/content/data";
import { prds } from "@/content/prd";
import { projectLevel } from "@/content/recruiting";

export const metadata: Metadata = { title: "Evidence library", description: "Product requirements, an architecture outline, roadmap, business case, prioritisation and delivery templates by Mark Jerome Gomez.", alternates: { canonical: "/evidence/" } };

const roadmap = [["Now", "Prove one operator workflow end to end", "Exit: operators complete it without help"], ["Next", "Integrate the second data source and measure adoption", "Exit: weekly use holds"], ["Later", "Repeat on a second site using the same method", "Exit: setup effort falls"]];
const bizCase = [["Problem", "Who loses time or money today, and how we know"], ["Options", "Do nothing, a simple rule, a platform change"], ["Value", "The measure that should move, with its baseline"], ["Cost", "Build, integration, operation and change effort"], ["Risk", "What would make this fail, and the cheapest test"], ["Decision", "Proceed, pilot or stop, with the stop condition"]];
const criteria = [["User and operator value", "Which job improves?"], ["Integration fit", "Which systems and data must connect?"], ["Evidence", "Has it worked in a comparable setting?"], ["Operability", "Who runs it after launch?"]];
const raid = [["Risk", "Sensor coverage gaps delay acceptance", "Survey two sample zones before ordering"], ["Assumption", "Existing system exposes a usable API", "Confirm with a test call in discovery"], ["Issue", "Test data does not match site naming", "Agree one naming table with owners"], ["Dependency", "Network access approval from ICT", "Raise early and track weekly"]];

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return <div className="card mt-6 overflow-x-auto p-2"><table className="w-full text-left text-sm"><thead><tr>{head.map((h) => <th key={h} className="mono p-3 text-[.68rem] uppercase tracking-widest text-accent">{h}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[1]} className="border-t border-line/10 align-top">{r.map((c, i) => <td key={i} className={`p-3 ${i ? "text-soft" : "font-semibold"}`}>{c}</td>)}</tr>)}</tbody></table></div>;
}

export default function Evidence() {
  const own = projects.filter((p) => p.type !== "Professional" && prds[p.slug]);
  return (
    <>
      <PageHeader eyebrow="Evidence library" title="See how the work is written down." intro="Requirements from my own projects, and illustrative templates that show my method. No employer or client documents are published." />
      <section className="wrap sec">
        <SectionHead eyebrow="Product documentation" title="Requirements documents." lead="Goals, requirements, acceptance criteria, metrics and risks." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{own.map((p) => <Link key={p.slug} href={`/projects/${p.slug}/`} className="card block p-5"><Maturity level={projectLevel[p.slug]} /><p className="display mt-3 text-xl">{p.name}</p><p className="mt-1 text-sm text-soft">Version {prds[p.slug].meta.version} · {prds[p.slug].meta.updated}</p></Link>)}</div>
      </section>
      <section className="wrap sec"><SectionHead eyebrow="Architecture · illustrative" title="Connected platform outline." /><div className="card mt-6 p-5 md:p-8"><FlowDiagram steps={["Devices and sensors", "Gateways and networks", "APIs and data services", "Digital twin and rules", "Dashboards and actions"]} /></div></section>
      <section className="wrap sec"><SectionHead eyebrow="Roadmap · illustrative" title="Outcomes before features." /><Table head={["Horizon", "Aim", "Evidence to move on"]} rows={roadmap} /></section>
      <section className="wrap sec"><SectionHead eyebrow="Business case · template" title="One page before a commitment." /><Table head={["Section", "What it must answer"]} rows={bizCase} /></section>
      <section className="wrap sec"><SectionHead eyebrow="Prioritisation · illustrative" title="Agree the criteria before the pitch." lead="Example criteria only. The employer framework behind my blueprint case study is not reproduced." /><Table head={["Criterion", "Question"]} rows={criteria} /><Link href="/case-studies/smart-city-solution-blueprint/" className="btn btn-ghost mt-5">The blueprint case study</Link></section>
      <section className="wrap sec"><SectionHead eyebrow="Delivery · synthetic example" title="RAID log with a next action on every line." /><Table head={["Type", "Entry", "Next action"]} rows={raid} /></section>
      <HireCta />
    </>
  );
}
