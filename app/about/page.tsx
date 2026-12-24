import type { Metadata } from "next";
import Link from "next/link";
import { DriftPhotos, VoicePlayer } from "@/components/showcase/About";
import { BigMe } from "@/components/showcase/BigMe";
import { Reveal } from "@/components/Reveal";
import { now, chapters } from "@/content/data";

export const metadata: Metadata = { title: "About", description: "The story behind the resume: Batangas to the UAE, engineering to product.", alternates: { canonical: "/about/" } };

const scout = chapters.find((c) => c.id === "scout")!;

function Photo({ name, alt, w, h, className = "" }: { name: string; alt: string; w: number; h: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/img/${name}.webp`} alt={alt} width={w} height={h} loading="lazy" decoding="async" className={`ab-photo ${className}`} />;
}

export default function About() {
  return (
    <>
      <section className="ab-hero">
        <DriftPhotos />
        <div>
          <p className="eyebrow">About</p>
          <h1 className="display">Batangas<br />first.</h1>
          <p>I grew up in Batangas, Philippines, with big dreams and no clear idea where life would lead me. Along the way, I became an <strong>Eagle Scout</strong>, earned my engineering license, completed my MBA, and eventually found myself building a career thousands of kilometers from home, in the UAE.</p>
          <p>{scout.body}</p>
          <p>But those are just the milestones, not the whole story.</p>
        </div>
      </section>
      <div className="wrap">
        <BigMe />
        <section className="ab-row ab-flip">
          <Photo name="mark-travel" alt="Mark travelling, in a cream hoodie" w={900} h={1125} />
          <div className="ab-text">
            <h2>The quiet type.</h2>
            <p>I&apos;ve always been more comfortable observing, listening, and figuring things out than being the loudest person in the room. I&apos;m curious by nature, constantly learning, and sometimes guilty of overthinking before taking the first step.</p>
            <p>My journey hasn&apos;t been a straight line. I&apos;ve changed directions, started over, made mistakes, and discovered interests I never imagined I&apos;d pursue. From engineering and technology to building products, exploring business ideas, improving my health, and learning how to enjoy life beyond work.</p>
            <p>I&apos;m still learning to speak up, put myself out there, and share the journey instead of waiting until everything is perfect.</p>
          </div>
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
        <VoicePlayer />
      </div>
    </>
  );
}
