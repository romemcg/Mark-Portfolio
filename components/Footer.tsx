import Link from "next/link";
import { site } from "@/content/data";
import { Wordmark } from "./Wordmark";
import { GithubIcon, LinkedinIcon, MailIcon } from "./Icons";

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ["Work", [["/projects/", "Projects"], ["/case-studies/", "Case studies"], ["/career/", "Career"]]],
    ["Person", [["/about/", "About"], ["/now/", "Now"], ["/recommendations/", "Recommendations"]]],
    ["Hiring", [["/recruiter/", "Recruiter view"], ["/hiring-manager/", "Hiring managers"], ["/technical/", "Technical leaders"], ["/lab/", "Product lab"], ["/evidence/", "Evidence library"], ["/contact/", "Contact"]]],
  ];
  return (
    <footer className="relative mt-24 border-t border-line/10 bg-bg/70 py-14 backdrop-blur">
      <div className="wrap grid gap-10 md:grid-cols-[1.4fr_2fr]">
        <div>
          <Wordmark large />
          <p className="mt-3 max-w-xs text-sm text-soft">{site.tagline}</p>
          <div className="mt-5 flex gap-2">
            {[[site.linkedin, "LinkedIn", <LinkedinIcon key="l" />], [site.github, "GitHub", <GithubIcon key="g" />], [`mailto:${site.email}`, "Email", <MailIcon key="m" />]].map(([h, l, i]) => (
              <a key={l as string} href={h as string} aria-label={l as string} className="grid h-10 w-10 place-items-center rounded-xl border border-line/15 transition hover:-translate-y-0.5 hover:border-accent hover:text-accent">{i}</a>
            ))}
          </div>
        </div>
        <nav aria-label="More" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {cols.map(([t, ls]) => (
            <div key={t}><p className="mono text-[.65rem] uppercase tracking-[.2em] text-soft">{t}</p>
              <ul className="mt-3 space-y-2 text-sm">{ls.map(([h, l]) => <li key={h}><Link href={h} className="hover:text-accent">{l}</Link></li>)}</ul>
            </div>
          ))}
        </nav>
      </div>
      <p className="wrap mono mt-10 text-[.7rem] text-soft">© 2026 Mark Gomez · {site.base}</p>
    </footer>
  );
}
