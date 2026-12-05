import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { CareerJourney } from "@/components/CareerJourney";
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
      <section id="recruiter" className="wrap sec scroll-mt-20">
        <div className="card flex flex-col items-start justify-between gap-5 p-7 md:flex-row md:items-center">
          <div><h2 className="display text-3xl">Short on time?</h2><p className="mt-2 text-soft">Impact, qualifications, projects and CV on one screen.</p></div>
          <Link href="/recruiter/" className="btn btn-accent !px-6 !py-3">Open the Recruiter view <span aria-hidden>→</span></Link>
        </div>
      </section>
    </>
  );
}
