import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { LabDemos } from "@/components/lab/LabDemos";
import { HireCta } from "@/components/HireCta";

export const metadata: Metadata = { title: "Product lab", description: "Interactive demonstrations with synthetic data: connected vehicles, IoT design, predictive maintenance and prioritisation.", alternates: { canonical: "/lab/" } };

export default function Lab() {
  return (
    <>
      <PageHeader eyebrow="Product lab" title="Try the trade offs." intro="Small working demonstrations of how I reason about connected products. They use synthetic data and are not client systems." />
      <section className="wrap py-6">
        <LabDemos />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Link href="/case-study/" className="card block p-6"><p className="eyebrow">Digital twin</p><p className="display mt-2 text-2xl">Walk through an intelligent building.</p><p className="mt-2 text-sm text-soft">Interactive independent case study.</p></Link>
          <Link href="/projects/likaro/" className="card block p-6"><p className="eyebrow">Smart district</p><p className="display mt-2 text-2xl">LIKARO, a learning studio in 3D.</p><p className="mt-2 text-sm text-soft">My own project, in development.</p></Link>
        </div>
      </section>
      <HireCta />
    </>
  );
}
