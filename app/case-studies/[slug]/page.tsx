import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, projects } from "@/content/data";
import { PageOpen } from "@/components/pages/PageOpen";
import { Frame } from "@/components/pages/Frame";
import { caseVisual } from "@/content/visuals";
import { Maturity } from "@/components/Maturity";
import { caseLevel } from "@/content/recruiting";
import { Reveal } from "@/components/Reveal";
import { SectionRail } from "@/components/SectionRail";
import { NextUp } from "@/components/NextUp";
import { BlueprintStory } from "@/components/stories/BlueprintStory";

export function generateStaticParams() { return caseStudies.map((c) => ({ slug: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const c = caseStudies.find((x) => x.slug === slug);
  return c ? { title: c.title, description: c.blurb, alternates: { canonical: `/case-studies/${c.slug}/` } } : {};
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const c = caseStudies.find((x) => x.slug === slug);
  if (!c) notFound();
  if (c.slug === "smart-city-solution-blueprint") return <BlueprintStory />;
  const Sec = ({ t, children }: { t: string; children: React.ReactNode }) => <Reveal><section data-rail={t} className="cs-sec"><h2>{t}</h2><div className="prose-s">{children}</div></section></Reveal>;
  const related = projects.filter((x) => x.caseStudies?.includes(c.slug));
  const ul = (a: string[]) => <ul>{a.map((x) => <li key={x}>{x}</li>)}</ul>;
  const next = caseStudies[(caseStudies.indexOf(c) + 1) % caseStudies.length];
  return (
    <>
    <PageOpen eyebrow={c.category} title={c.title} intro={c.blurb} />
    <article className="wrap pb-10">
      <p className="px-meta">{caseLevel[c.slug]} · {c.context}</p>
      {caseVisual[c.slug] && <Frame visual={caseVisual[c.slug]} eager className="mt-6" />}
      <div className="cs-body">
        <Sec t="Context and problem"><p>{c.problem}</p></Sec>
        {c.studio && <Sec t="The hypothesis"><p>{c.studio.hypothesis}</p></Sec>}
        {c.studio && <Sec t="My role"><p>{c.studio.role}</p></Sec>}
        <Sec t="Decisions and trade offs">{ul(c.decisions)}</Sec>
        <Sec t="Implementation approach">
          <ol className="cs-path mb-6" aria-label="Path">{c.flow.map((f) => <li key={f}>{f}</li>)}</ol>
          {ul(c.approach)}
        </Sec>
        {c.studio && <Sec t="How the workflow fits together">
          <p>This is the working process at a conceptual level. The connections represent human-directed handoffs between AI capabilities.</p>
          <ol className="cs-steps">{c.studio.workflow.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol>
        </Sec>}
        <Sec t="Validation and outcomes">{ul(c.outcome)}</Sec>
        {c.studio && <Sec t="Outputs and current status">
          <ol className="cs-steps">{c.studio.outputs.map((o) => <li key={o.title}><h3>{o.title} <span className="px-meta">{o.status}</span></h3><p>{o.description}</p></li>)}</ol>
        </Sec>}
        {c.studio && <Sec t="Challenges and limits">{ul(c.studio.challenges)}</Sec>}
        <Sec t="Lessons learned"><p>{c.learned}</p></Sec>
        {c.studio && <Sec t="Future roadmap">{ul(c.studio.roadmap)}</Sec>}
        {related.length > 0 && <Sec t="Related projects"><ul>{related.map((r) => <li key={r.slug}><Link className="underline decoration-accent" href={`/projects/${r.slug}/`}>{r.name}</Link></li>)}</ul></Sec>}
      </div>
      <SectionRail />
      <NextUp label="Next case study" title={next.title} text={next.blurb} href={`/case-studies/${next.slug}/`} />
    </article>
    </>
  );
}
