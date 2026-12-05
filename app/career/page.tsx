import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { CareerJourney } from "@/components/CareerJourney";
import { Constellation } from "@/components/Constellation";
import { certs } from "@/content/data";

export const metadata: Metadata = { title: "Career", description: "Interactive career timeline: experience, education and credentials.", alternates: { canonical: "/career/" } };

export default function Career() {
  return (
    <>
      <PageHeader eyebrow="Career" title="My career journey." intro="From electronics manufacturing to smart city platforms and AI products. Select any bar to open that chapter." />
      <section className="wrap py-6"><CareerJourney /></section>
      <section className="wrap sec">
        <p className="eyebrow">Credentials</p><h2 className="display sec-title">Licences and certifications.</h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{certs.map((c) => <li key={c} className="card p-4 text-sm leading-relaxed">{c}</li>)}</ul>
      </section>
      <section id="ecosystem" className="wrap sec scroll-mt-20">
        <p className="eyebrow">Capabilities</p><h2 className="display sec-title">A web of what connects.</h2><p className="sec-lead">Select a capability to see where it shows up in my work.</p>
        <div className="mt-10"><Constellation /></div>
        <Link href="/projects/" className="btn btn-ghost mt-8">See the projects behind these <span aria-hidden>→</span></Link>
      </section>
    </>
  );
}
