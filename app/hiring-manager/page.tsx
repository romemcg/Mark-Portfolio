import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { AudienceNav } from "@/components/AudienceNav";
import { Maturity } from "@/components/Maturity";
import { HireCta } from "@/components/HireCta";
import { Reveal } from "@/components/Reveal";
import { recruiter } from "@/content/data";
import { stories } from "@/content/recruiting";

export const metadata: Metadata = { title: "For hiring managers", description: "How Mark Jerome Gomez works as a technical product manager: business problems, personal contribution, product decisions and results.", alternates: { canonical: "/hiring-manager/" } };

export default function HiringManager() {
  return (
    <>
      <PageHeader eyebrow="Hiring manager view" title="How I make product decisions." intro="Four pieces of work, each with the problem, what I did, the call that mattered and what came of it." />
      <AudienceNav on="hiring" />
      <section className="wrap grid gap-5 py-10">
        {stories.map((s) => (
          <Reveal key={s.title}>
            <article className="card p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-3"><Maturity level={s.level} /><span className="mono text-xs text-soft">{s.where}</span></div>
              <h2 className="display mt-3 text-2xl md:text-3xl">{s.title}</h2>
              <dl className="mt-5 grid gap-5 md:grid-cols-2">
                {([["Business problem", s.problem], ["My contribution", s.mine], ["Product decision", s.decision], ["Result", s.result]] as const).map(([k, v]) => (
                  <div key={k}><dt className="mono text-[.68rem] uppercase tracking-widest text-accent">{k}</dt><dd className="mt-1.5 text-sm leading-relaxed">{v}</dd></div>
                ))}
              </dl>
              <details className="mt-5 text-sm"><summary className="cursor-pointer font-semibold text-accent">Technical shape</summary><p className="mt-2 text-soft">{s.tech}</p></details>
              <Link href={s.href} className="btn btn-ghost mt-5">Read the evidence <span aria-hidden>→</span></Link>
            </article>
          </Reveal>
        ))}
        <p className="text-xs text-soft">{recruiter.impactNote}</p>
      </section>
      <HireCta title="Want to test how I would approach your problem?" />
    </>
  );
}
