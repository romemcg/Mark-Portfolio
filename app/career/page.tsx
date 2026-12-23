import type { Metadata } from "next";
import Link from "next/link";
import { PageOpen } from "@/components/pages/PageOpen";
import { Journey } from "@/components/pages/Journey";
import { Career3D } from "@/components/showcase/Career3D";
import { Constellation } from "@/components/Constellation";

export const metadata: Metadata = { title: "Career", description: "Experience, education and credentials of Mark Gomez.", alternates: { canonical: "/career/" } };

export default function Career() {
  return (
    <>
      <PageOpen eyebrow="Career" title="From components to cities." intro="Electronics manufacturing first, then IoT, smart city platforms and AI products." />
      <Career3D />
      <div className="wrap"><h2 className="display sec-title">The detail.</h2></div>
      <Journey />
      <section id="ecosystem" className="wrap sec scroll-mt-20">
        <p className="eyebrow">Capabilities</p><h2 className="display sec-title">A web of what connects.</h2><p className="sec-lead">Select a capability to see where it shows up in my work.</p>
        <div className="mt-10"><Constellation /></div>
        <Link href="/projects/" className="btn btn-ghost mt-8">See the projects behind these <span aria-hidden>→</span></Link>
      </section>
    </>
  );
}
