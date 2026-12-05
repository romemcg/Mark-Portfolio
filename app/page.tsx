import Link from "next/link";
import { Hero } from "@/components/Hero";
import { LogoStrip, TechStrip } from "@/components/LogoStrip";
import { Reveal } from "@/components/Reveal";
import { Constellation } from "@/components/Constellation";
import { Maturity } from "@/components/Maturity";
import { projectLevel } from "@/content/recruiting";
import { AudienceNav } from "@/components/AudienceNav";
import { ProjectCover } from "@/components/ProjectCover";
import { Transformation } from "@/components/Transformation";
import { SectionHead } from "@/components/home/SectionHead";
import { ImpactDashboard } from "@/components/home/ImpactDashboard";
import { PlatformStack } from "@/components/home/PlatformStack";
import { Showcase } from "@/components/home/Showcase";
import { ExperienceMap } from "@/components/home/ExperienceMap";
import { ai, chapters, projects, now, site, recommendations, transformation } from "@/content/data";

export default function Home() {
  const pick = projects.filter((p) => p.type === "Personal").slice(0, 4);
  return (
    <>
      <Hero />
      <LogoStrip />

      <div className="pt-12"><AudienceNav on="" /></div>

      <section className="wrap sec">
        <SectionHead eyebrow="Impact console" title="Adoption, not launch, is the finish line." lead="Across manufacturing, IoT SaaS and smart city programmes, the work that mattered was what people actually used. Pick a chapter." />
        <ImpactDashboard />
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="How the pieces connect" title="From a sensor on a wall to a decision in a room." lead="The platform work I do, layer by layer. Switch between plain language and technical detail." />
        <PlatformStack />
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="Selected case studies" title="Problems, decisions and trade offs." />
        <Showcase />
        <Link href="/case-studies/" className="btn btn-ghost mt-6">All case studies <span aria-hidden>→</span></Link>
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="AI in practice" title={ai.headline} lead={ai.body} />
        <div className="mt-8 flex flex-wrap gap-2">{ai.skills.map((k) => <span key={k} className="chip">{k}</span>)}</div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {ai.proof.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.07}><Link href={p.href} className="card block h-full p-6"><p className="display text-xl">{p.name}</p><p className="mt-2 text-sm leading-relaxed text-soft">{p.what}</p><span aria-hidden className="mt-4 block text-accent">→</span></Link></Reveal>
          ))}
        </div>
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="Lab" title="Things I build to learn faster." lead="An immersive learning studio, planning apps, a knowledge platform for smart cities and a job search tool that cannot invent facts." />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pick.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.06}>
              <article className="card shot-zoom relative flex h-full flex-col p-3">
                <ProjectCover index={i} tech={p.tech} title={p.name} slug={p.slug} />
                <div className="flex flex-1 flex-col p-2 pt-4"><h3 className="display text-xl"><Link href={`/projects/${p.slug}/`} className="after:absolute after:inset-0">{p.name}</Link></h3><p className="mt-2 line-clamp-3 flex-1 text-sm text-soft">{p.blurb}</p><div className="mt-4"><Maturity level={projectLevel[p.slug]} /></div></div>
              </article>
            </Reveal>
          ))}
        </div>
        <Link href="/projects/" className="btn btn-ghost mt-6">All projects <span aria-hidden>→</span></Link>
      </section>

      <section id="ecosystem" className="wrap sec">
        <SectionHead eyebrow="Capability ecosystem" title="Not a list of skill bars. A web of what connects." lead="Select a capability to see where it shows up in my work." />
        <div className="mt-10"><Constellation /></div>
      </section>

      <section className="wrap sec">
        <SectionHead eyebrow="Experience map" title="Built across the Philippines and the Gulf." />
        <ExperienceMap />
      </section>

      <section className="wrap sec grid gap-4 md:grid-cols-2">
        <Reveal><div className="card flex h-full flex-col p-7">
          <p className="eyebrow">Beyond work</p><h2 className="display mt-3 text-3xl">Get to know me.</h2>
          <p className="mt-3 text-soft">From Batangas to the UAE. Eagle Scout, licensed engineer, MBA. Quiet by default, and learning to share earlier.</p>
          <ul className="mt-5 flex-1 divide-y divide-line/10">{[chapters[1], chapters[3], chapters[5], chapters[9]].map((c) => <li key={c.id} className="flex gap-4 py-3"><span className="mono w-28 shrink-0 text-xs text-accent">{c.year}</span><span className="text-sm font-semibold">{c.title}</span></li>)}</ul>
          <Link href="/about/" className="btn btn-ghost mt-5 self-start">Read my story</Link>
        </div></Reveal>
        <Reveal delay={0.08}><div className="card flex h-full flex-col p-7">
          <p className="eyebrow">Discipline</p><h2 className="display mt-3 text-3xl">A 43 kg transformation.</h2>
          <p className="mt-3 text-soft">{transformation.text}</p>
          <div className="mt-5 flex-1"><Transformation /></div>
          <Link href="/about/#beyond-work" className="btn btn-ghost mt-5 self-start">The story behind it</Link>
        </div></Reveal>
        <Reveal><div className="card flex h-full flex-col p-7">
          <p className="eyebrow">Now</p><h2 className="display mt-3 text-3xl">What I&apos;m up to.</h2>
          <p className="mt-3 text-soft">{now.focus}</p>
          <ul className="mt-5 flex-1 space-y-3 text-sm">{now.building.map((b) => <li key={b} className="flex items-start gap-3"><span aria-hidden className="live-dot mt-1.5 shrink-0" />{b}</li>)}</ul>
          <Link href="/now/" className="btn btn-ghost mt-5 self-start">See the Now page</Link>
        </div></Reveal>
        <Reveal delay={0.08}><figure className="card flex h-full flex-col p-7">
          <p className="eyebrow">What people say</p>
          <blockquote className="display mt-5 flex-1 text-2xl leading-snug">&ldquo;{recommendations[0].quote.split(". ").slice(-1)[0]}&rdquo;</blockquote>
          <figcaption className="mt-5 text-sm text-soft"><b className="text-ink">{recommendations[0].name}</b>, {recommendations[0].role}, {recommendations[0].org}</figcaption>
          <Link href="/recommendations/" className="btn btn-ghost mt-5 self-start">All recommendations</Link>
        </figure></Reveal>
      </section>

      <div className="pt-16"><TechStrip /></div>

      <Reveal className="wrap pt-6">
        <div className="card overflow-hidden px-6 py-16 text-center">
          <div aria-hidden className="gridlines" />
          <h2 className="display relative text-4xl md:text-6xl">Let&apos;s talk.</h2>
          <p className="relative mx-auto mt-4 max-w-md text-soft">Hiring, partnering or comparing notes on connected platforms.</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${site.email}`} className="btn btn-accent !px-6 !py-3">Email me</a>
            <a href={site.linkedin} className="btn btn-ghost !px-6 !py-3">LinkedIn</a>
            <Link href="/recruiter/" className="btn btn-ghost !px-6 !py-3">Recruiter view</Link>
          </div>
        </div>
      </Reveal>
    </>
  );
}
