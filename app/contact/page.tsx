import type { Metadata } from "next";
import { PageOpen } from "@/components/pages/PageOpen";
import { ContactForm } from "@/components/ContactForm";
import { BusinessCard } from "@/components/BusinessCard";
import { Signature } from "@/components/film/Signature";
import { site } from "@/content/data";

export const metadata: Metadata = { title: "Contact", description: "Get in touch about roles, collaboration or projects.", alternates: { canonical: "/contact/" } };

export default function Contact() {
  return (
    <>
      <PageOpen eyebrow="Contact" title="Let’s talk." intro="Product roles, collaboration or a project idea. The fastest way to reach me is email." />
      <section className="wrap ct">
        <div>
          <a href={`mailto:${site.email}`} className="ct-mail">{site.email}</a>
          <div className="ct-actions">
            <a href={`mailto:${site.email}`} className="btn btn-accent cta-pulse !px-7 !py-3.5">Email me</a>
            <a href="/mark-gomez.vcf" download="Mark-Gomez.vcf" className="btn btn-ghost !px-7 !py-3.5">Save my contact</a>
          </div>
          <ul className="ct-links">
            <li><a href={site.linkedin}>LinkedIn</a></li>
            <li><a href={site.github}>GitHub</a></li>
            <li><a href={`tel:${site.phone}`}>{site.phoneDisplay}</a></li>
          </ul>
          <p className="text-sm text-soft">Based in the {site.base}.</p>
        </div>
        <div className="bc-tilt flex justify-center lg:justify-end"><BusinessCard /></div>
      </section>
      {site.formEndpoint && <div className="wrap max-w-xl"><ContactForm /></div>}
      <Signature />
    </>
  );
}
