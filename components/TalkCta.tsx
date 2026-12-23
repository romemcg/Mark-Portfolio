import Link from "next/link";
import { site } from "@/content/data";

export function TalkCta({ title = "Let's talk.", lead = "Got a problem where sensors, systems and people refuse to agree? I’d like to hear it." }: { title?: string; lead?: string }) {
  return (
    <section className="closing wrap text-center">
      <span aria-hidden className="orb-float mx-auto block h-16 w-16"><span className="orb orb-live block h-16 w-16 rounded-full" /></span>
      <h2 className="closing-title">{title}</h2>
      <p className="mx-auto mt-4 max-w-md text-soft">{lead}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <a href={`mailto:${site.email}`} className="btn btn-accent cta-pulse !px-7 !py-3.5">Email me</a>
        <a href={site.linkedin} className="btn btn-ghost cta-glow !px-7 !py-3.5">LinkedIn</a>
        <Link href="/recruiter/" className="btn btn-ghost !px-7 !py-3.5">Recruiter view</Link>
      </div>
    </section>
  );
}
