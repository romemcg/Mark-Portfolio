import Link from "next/link";
import { Hero } from "@/components/Hero";
import { LogoStrip } from "@/components/LogoStrip";
import { Reveal } from "@/components/Reveal";
import { Maturity } from "@/components/Maturity";
import { projectLevel } from "@/content/recruiting";
import { AudienceNav } from "@/components/AudienceNav";
import { ProjectCover } from "@/components/ProjectCover";
import { SectionHead } from "@/components/home/SectionHead";
import { ImpactDashboard } from "@/components/home/ImpactDashboard";
import { PlatformStack } from "@/components/home/PlatformStack";
import { Showcase } from "@/components/home/Showcase";
import { ExperienceMap } from "@/components/home/ExperienceMap";
import { TalkCta } from "@/components/TalkCta";
import { projects, recommendations } from "@/content/data";

// One narrative: introduction, journey, expertise, evidence, what I build, trust, connection.
export default function Home() {
  const pick = projects.filter((p) => p.type === "Personal").slice(0, 3);
  const quote = recommendations[0];
  return (
    <>
      <Hero />
      <LogoStrip />

      <section className="wrap sec">
        <SectionHead eyebrow="Journey" title="Engineering first. Product ever since." lead="From electronics manufacturing in the Philippines to IoT, digital twin and smart city platforms in the Gulf." />
        <ExperienceMap />
        <Link href="/career/" className="btn btn-ghost mt-6">The full career timeline <span aria-hidden>→</span></Link>
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="Expertise" title="From a sensor on a wall to a decision in a room." lead="The platform work I do, layer by layer. Switch between plain language and technical detail." />
        <PlatformStack />
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="Evidence" title="Adoption, not launch, is the finish line." lead="What changed in each role. Pick a chapter." />
        <ImpactDashboard />
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="Judgment" title="Problems, decisions and trade offs." />
        <Showcase />
        <Link href="/case-studies/" className="btn btn-ghost mt-6">All case studies <span aria-hidden>→</span></Link>
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="Innovation" title="Products I design and build myself." />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {pick.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.06}>
              <article className="card shot-zoom relative flex h-full flex-col p-3">
                <ProjectCover index={i} tech={p.tech} title={p.name} slug={p.slug} />
                <div className="flex flex-1 flex-col p-2 pt-4"><h3 className="display text-xl"><Link href={`/projects/${p.slug}/`} className="after:absolute after:inset-0">{p.name}</Link></h3><p className="mt-2 line-clamp-3 flex-1 text-sm text-soft">{p.blurb}</p><div className="mt-4"><Maturity level={projectLevel[p.slug]} /></div></div>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3"><Link href="/projects/" className="btn btn-ghost">All projects <span aria-hidden>→</span></Link><Link href="/lab/" className="btn btn-ghost">Try the interactive demos</Link></div>
      </section>

      <Reveal className="wrap sec">
        <figure className="mx-auto max-w-3xl text-center">
          <blockquote className="display text-2xl leading-snug md:text-4xl">&ldquo;{quote.quote.split(". ").slice(-1)[0]}&rdquo;</blockquote>
          <figcaption className="mt-5 text-sm text-soft"><b className="text-ink">{quote.name}</b>, {quote.role}, {quote.org}</figcaption>
          <Link href="/about/#recommendations" className="mt-4 inline-block text-sm text-accent underline underline-offset-4">More recommendations</Link>
        </figure>
      </Reveal>

      <div className="sec"><AudienceNav on="" /></div>
      <TalkCta />
    </>
  );
}
