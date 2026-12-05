import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { AudienceNav } from "@/components/AudienceNav";
import { CareerView } from "@/components/CareerView";

export const metadata: Metadata = { title: "Recruiter view", description: "CV, impact, qualifications and selected projects of Mark Jerome Gomez, Technical Product Manager in the UAE.", alternates: { canonical: "/recruiter/" } };

export default function Recruiter() {
  return (
    <>
      <PageHeader eyebrow="Recruiter view" title="Everything you need to shortlist." intro="CV, results, qualifications and the projects most relevant to your role." />
      <AudienceNav on="recruiter" />
      <section className="wrap py-6"><CareerView /></section>
    </>
  );
}
