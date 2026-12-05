import Link from "next/link";
import { site } from "@/content/data";

export function TalkCta({ title = "Let's talk.", lead = "Hiring, partnering or comparing notes on connected platforms." }: { title?: string; lead?: string }) {
  return (
    <section className="wrap py-16 text-center">
      <span aria-hidden className="orb-float mx-auto block h-16 w-16"><span className="orb orb-live block h-16 w-16 rounded-full" /></span>
      <h2 className="display mt-8 text-4xl md:text-6xl">{title}</h2>
      <p className="mx-auto mt-4 max-w-md text-soft">{lead}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <a href={`mailto:${site.email}`} className="btn btn-accent cta-pulse !px-7 !py-3.5">Email me</a>
        <a href={site.linkedin} className="btn btn-ghost cta-glow !px-7 !py-3.5">LinkedIn</a>
        <Link href="/recruiter/" className="btn btn-ghost !px-7 !py-3.5">Recruiter view</Link>
      </div>
    </section>
  );
}
