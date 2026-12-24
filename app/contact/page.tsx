import type { Metadata } from "next";
import { ContactFinale } from "@/components/showcase/ContactFinale";
import { ContactForm } from "@/components/ContactForm";
import { BusinessCard } from "@/components/BusinessCard";
import { Signature } from "@/components/film/Signature";
import { site } from "@/content/data";

export const metadata: Metadata = { title: "Contact", description: "Get in touch about roles, collaboration or projects.", alternates: { canonical: "/contact/" } };

export default function Contact() {
  return (
    <>
      <ContactFinale />
      <section className="wrap fin-card"><div className="bc-tilt flex w-full max-w-[460px] justify-center"><BusinessCard /></div><p className="text-sm text-soft">Based in the {site.base}.</p></section>
      {site.formEndpoint && <div className="wrap max-w-xl"><ContactForm /></div>}
      <Signature />
    </>
  );
}
