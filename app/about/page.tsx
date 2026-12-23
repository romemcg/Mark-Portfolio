import type { Metadata } from "next";
import Link from "next/link";
import { PageOpen } from "@/components/pages/PageOpen";
import { Reveal } from "@/components/Reveal";
import { now, recommendations, chapters } from "@/content/data";

export const metadata: Metadata = { title: "About", description: "The story behind the resume: Batangas to the UAE, engineering to product.", alternates: { canonical: "/about/" } };

const scout = chapters.find((c) => c.id === "scout")!;

function Photo({ name, alt, w, h, className = "" }: { name: string; alt: string; w: number; h: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/img/${name}.webp`} alt={alt} width={w} height={h} loading="lazy" decoding="async" className={`ab-photo ${className}`} />;
}

export default function About() {
  return (
    <>
      <PageOpen eyebrow="About" title="The story behind the resume." intro="A small town kid from Batangas, still figuring out how far life can take him." />
      <div className="wrap">
        <section className="ab-row">
          <Photo name="mark-about" alt="Mark Gomez in a dark suit in an office" w={900} h={900} />
          <div className="ab-text">
            <h2>Batangas first.</h2>
            <p>I grew up in Batangas, Philippines, with big dreams and no clear idea where life would lead me. Along the way, I became an <strong>Eagle Scout</strong>, earned my engineering license, completed my MBA, and eventually found myself building a career thousands of kilometers from home, in the UAE.</p>
            <p className="ab-aside">{scout.body}</p>
            <p>But those are just the milestones, not the whole story.</p>
          </div>
        </section>
        <section className="ab-row ab-flip">
          <Photo name="mark-travel" alt="Mark travelling, in a cream hoodie" w={900} h={1125} />
          <div className="ab-text">
            <h2>The quiet type.</h2>
            <p>I&apos;ve always been more comfortable observing, listening, and figuring things out than being the loudest person in the room. I&apos;m curious by nature, constantly learning, and sometimes guilty of overthinking before taking the first step.</p>
            <p>My journey hasn&apos;t been a straight line. I&apos;ve changed directions, started over, made mistakes, and discovered interests I never imagined I&apos;d pursue. From engineering and technology to building products, exploring business ideas, improving my health, and learning how to enjoy life beyond work.</p>
            <p>I&apos;m still learning to speak up, put myself out there, and share the journey instead of waiting until everything is perfect.</p>
          </div>
        </section>
        <section id="beyond-work" className="ab-strip scroll-mt-24" aria-label="Life beyond work">
          <Photo name="mark-night" alt="Mark in a blue T-shirt on a city evening" w={900} h={1197} />
          <Photo name="mark-lounge" alt="Mark in a grey suit, seated with a coffee" w={900} h={1200} />
          <Photo name="mark-venue" alt="Mark standing outside a glass building" w={900} h={1200} />
        </section>
        <Reveal><blockquote className="ab-quote">This is more than my resume. It&apos;s the story of where I started, what I&apos;ve learned, and the person I&apos;m still becoming.</blockquote></Reveal>
        <section className="ab-two">
          <div><h2>How I work.</h2><p>When I am focused on a problem I can go deep and keep moving without always sharing enough along the way. I have learned that people need visibility and context. So I share progress earlier and ask for input before things feel perfect.</p></div>
          <div><h2>What I value.</h2><p>Understand the product, the people using it and the problem. Then keep making it better. I try not to hide behind frameworks and vocabulary.</p></div>
        </section>
        <section id="now" className="ab-now scroll-mt-24">
          <h2>Right now.</h2><p>{now.focus}</p>
          <dl>{([["Building", now.building], ["Learning", now.learning], ["Recently completed", now.recent]] as const).map(([t, items]) => <div key={t}><dt>{t}</dt><dd><ul>{items.map((i) => <li key={i}>{i}</li>)}</ul></dd></div>)}</dl>
          <p><Link href="/career/" className="font-semibold text-accent">The full career journey <span aria-hidden>→</span></Link></p>
        </section>
        <section id="recommendations" className="ab-recs scroll-mt-24">
          <h2>What people say.</h2>
          <p className="text-soft">All {recommendations.length}, as written on LinkedIn.</p>
          <div>
            {recommendations.map((r) => (
              <figure key={r.name}>
                <blockquote>{r.quote}</blockquote>
                <figcaption>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.photo && <img src={r.photo} alt="" width={44} height={44} loading="lazy" />}
                  <span><b>{r.name}</b><span>{[r.role, r.org].filter(Boolean).join(", ")}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
