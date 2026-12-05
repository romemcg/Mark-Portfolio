import { site } from "@/content/data";
export function HireCta({ title = "Worth a conversation?" }: { title?: string }) {
  return (
    <section className="wrap py-12">
      <div className="card px-6 py-12 text-center">
        <h2 className="display text-3xl md:text-4xl">{title}</h2>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a href={`mailto:${site.email}`} className="btn btn-accent !px-6 !py-3">Email me</a>
          <a href="/Mark-Gomez-CV.pdf" download className="btn btn-ghost !px-6 !py-3">Download CV</a>
          <a href={site.linkedin} className="btn btn-ghost !px-6 !py-3">LinkedIn</a>
        </div>
      </div>
    </section>
  );
}
