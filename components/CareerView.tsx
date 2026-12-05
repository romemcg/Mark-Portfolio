import Image from "next/image";
import { recruiter, recruiterSummary, site } from "@/content/data";
import { RecruiterLens } from "./RecruiterLens";

export function CareerView() {
  return (
    <div className="space-y-5">
          <section className="card p-5 md:p-6" aria-labelledby="rv-docs">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <h2 id="rv-docs" className="rv-h">Professional documents</h2>
              <div className="flex flex-wrap gap-2">
                <a className="btn btn-accent !px-4 !py-2 !text-sm" href={`mailto:${site.email}`}>Email me <span aria-hidden>→</span></a>
                <a className="btn btn-ghost !px-4 !py-2 !text-sm" href={site.linkedin}>LinkedIn</a>
                <a className="btn btn-ghost !px-4 !py-2 !text-sm" href={`tel:${site.phone}`}>{site.phoneDisplay}</a>
                <a className="btn btn-ghost !px-4 !py-2 !text-sm" href="/mark-gomez.vcf" download>Save contact</a>
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {[recruiter.docs.cv, recruiter.docs.onePager].map((d) => (
                <a key={d.href} href={d.href} download className="rv-doc">
                  <span><b className="block text-[.95rem]">{d.title}</b><span className="mt-1 block text-sm leading-snug text-soft">{d.note}</span></span>
                  <span aria-hidden className="text-xl text-accent">↓</span>
                </a>
              ))}
            </div>
          </section>

          <section aria-labelledby="rv-impact" className="rv-impact-d">
            <h2 id="rv-impact" className="sr-only">Selected business impact</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              {recruiter.impact.map((o) => (
                <div key={o.label} className="rv-stat card rounded-2xl p-4">
                  <p className="rv-num">{o.value}</p>
                  <p className="mt-2 text-sm leading-snug">{o.label}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-[.14em] text-soft">{o.where}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-soft">{recruiter.impactNote}</p>
          </section>

          <section className="card p-5 md:p-6"><h2 className="rv-h">Summary</h2><p className="mt-3 max-w-4xl leading-relaxed text-soft">{recruiterSummary}</p></section>
          <RecruiterLens />
          <section className="rv-board" aria-label="Professional impact snapshot">
            <header className="rv-head">
              <div className="rv-photo"><Image src="/img/mark-card.webp" alt={`Portrait of ${recruiter.name}`} width={160} height={160} className="h-full w-full rounded-full object-cover" /></div>
              <div className="rv-title">
                <h2 className="display text-3xl text-accent md:text-5xl">{recruiter.name}</h2>
                <p className="mt-2 text-base md:text-2xl">{recruiter.headline}</p>
                <p className="mt-2 text-xs font-semibold tracking-wide text-soft md:text-sm">{recruiter.domains}</p>
              </div>
            </header>
            <div className="rv-cols">
              <div className="rv-impact-m">
                <h3 className="rv-sec">Selected business impact</h3>
                <div className="grid grid-cols-2 gap-3">
                  {recruiter.impact.map((o) => (
                    <div key={o.label} className="rv-stat card rounded-2xl p-3">
                      <p className="rv-num">{o.value}</p>
                      <p className="mt-2 text-xs leading-snug">{o.label}</p>
                      <p className="mt-1.5 text-[.65rem] font-semibold uppercase tracking-[.12em] text-soft">{o.where}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-soft">{recruiter.impactNote}</p>
              </div>
              <div className="rv-left">
                <h3 className="rv-sec">Profile summary</h3>
                <ul className="rv-list">{recruiter.profile.map((p) => <li key={p.who}><b>{p.who}:</b> {p.what}</li>)}</ul>
                <h3 className="rv-sec">Education and certifications</h3>
                <ul className="rv-list">{recruiter.keyCreds.map((t) => <li key={t}>{t}</li>)}</ul>
                <h3 className="rv-sec">Former employers and experience</h3>
                <ul className="rv-list">{recruiter.employers.map((t) => <li key={t}>{t}</li>)}</ul>
                <p className="rv-note">{recruiter.independent}</p>
                <h3 className="rv-sec">Experience working in UAE and KSA</h3>
                <ul className="rv-list">{recruiter.gulf.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <div className="rv-right">
                <h3 className="rv-sec">Selected projects</h3>
                <div>{recruiter.projects.map((p) => (
                  <article key={p.name} className="rv-bar">
                    <h4 className="font-bold leading-snug">{p.name} <span className="rv-meta">{p.org} · {p.status}</span></h4>
                    <p>{p.what}</p>
                  </article>
                ))}</div>
              </div>
            </div>
          </section>

          <details className="card p-5 md:p-6 rv-more" open>
            <summary className="cursor-pointer text-sm font-semibold">Core strengths and certifications</summary>
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <div className="space-y-3">
                {recruiter.strengths.map((g) => (
                  <div key={g.group} className="rv-group"><h3>{g.group}</h3><p className="mt-1.5 text-sm leading-relaxed text-soft">{g.items.join(" · ")}</p></div>
                ))}
              </div>
              <div className="space-y-3">
                {recruiter.credentials.map((g) => (
                  <div key={g.group} className="rv-group"><h3>{g.group}</h3>
                    <ul className="mt-1.5 space-y-1 text-sm leading-snug">{g.items.map((c) => <li key={c} className="flex gap-2.5"><span aria-hidden className="rv-tick">✓</span><span>{c}</span></li>)}</ul>
                  </div>
                ))}
              </div>
            </div>
          </details>
    </div>
  );
}
