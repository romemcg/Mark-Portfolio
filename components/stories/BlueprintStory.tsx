import Link from "next/link";
import { Reveal } from "@/components/Reveal";

// Aldar decision framework. Only claims already published on this site; criteria names and weights are not shown.
const parts = ["Digital use cases", "Vendor checklist", "Scoring criteria", "Impact assessment"];
const sites = ["Saadiyat", "Mamsha", "The Grove"];

function Chapter({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal><section className="chapter"><p className="chapter-num" aria-hidden>{n}</p><div><h2 className="display text-2xl md:text-3xl">{title}</h2><div className="mt-4 space-y-4 text-lg leading-relaxed text-soft">{children}</div></div></section></Reveal>
  );
}

export function BlueprintStory() {
  return (
    <article className="pb-10">
      <header className="dark-stage">
        <div className="wrap grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <Link href="/case-studies/" className="text-sm text-soft hover:text-accent">← All case studies</Link>
            <p className="eyebrow mt-6">Employer delivery · Aldar Properties, Abu Dhabi</p>
            <h1 className="display mt-4 text-[clamp(2.2rem,5vw,3.9rem)] leading-[1.05]">A shared basis for a difficult comparison.</h1>
            <p className="mt-5 max-w-xl text-lg text-soft">Each development was repeating the work of comparing smart city proposals. I defined a reusable blueprint so options could be judged on the same basis before a shortlist was chosen.</p>
          </div>
          <figure>
            <div className="fw">
              <p className="fw-end">Vendor pitches, each with its own language</p>
              <div className="fw-core"><p className="display text-6xl text-accent">7</p><p className="text-sm text-soft">evaluation criteria, agreed before the pitch</p><ul>{parts.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <p className="fw-end">A shortlist you can explain</p>
              <ul className="fw-sites">{sites.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <figcaption className="mt-3 text-center text-xs text-soft">Conceptual diagram of the method. Criteria names, weights and vendor details are not published.</figcaption>
          </figure>
        </div>
      </header>
      <div className="wrap max-w-3xl">
        <Chapter n="01" title="The difficulty"><p>Proposals arrived with their own use cases, language and definition of value. Each development repeated the planning, with no shared way to compare options or to say why one was chosen.</p></Chapter>
        <Chapter n="02" title="The decision: agree the basis before judging the pitch"><p>I chose to score against a shared framework before shortlisting, so a proposal&rsquo;s presentation could not set the terms it was judged by.</p><p>I also chose reuse over a fresh assessment for every development. One framework applied three times beat three bespoke ones.</p></Chapter>
        <Chapter n="03" title="What happened after selection"><p>I paired the framework with MVP site selection criteria and post deployment adoption tracking. Delivery is not the finish line, adoption is.</p></Chapter>
        <Chapter n="04" title="What the evidence supports"><p>The framework was applied across Saadiyat, Mamsha and The Grove. It structured solution evaluation and reduced repeated planning work.</p><p className="rounded-2xl border border-line/15 bg-tint p-4 text-base">I do not publish a measured time saving, and this does not claim that every evaluated workstream reached go live.</p></Chapter>
        <Chapter n="05" title="What I took from it"><p>A framework needs the same care as a product: a clear user, a specific job and a reason to return to it.</p></Chapter>
        <div className="mt-6 flex flex-wrap gap-3"><Link href="/projects/aldar-connected-communities/" className="btn btn-accent">The wider Aldar Properties PJSC programme <span aria-hidden>→</span></Link></div>
      </div>
    </article>
  );
}
