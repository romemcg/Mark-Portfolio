import Link from "next/link";
const views = [
  { id: "recruiter", href: "/recruiter/", label: "Recruiter", note: "Fit in 60 seconds" },
  { id: "hiring", href: "/hiring-manager/", label: "Hiring manager", note: "Decisions and results" },
  { id: "technical", href: "/technical/", label: "Technical leader", note: "Architecture and builds" },
];
export function AudienceNav({ on }: { on: string }) {
  return (
    <nav aria-label="Choose your view" className="wrap">
      <p className="mono mb-3 text-center text-[.68rem] uppercase tracking-[.2em] text-soft">Choose your view</p>
      <ul className="aud">
        {views.map((v) => (
          <li key={v.id}>
            <Link href={v.href} aria-current={on === v.id ? "page" : undefined} className="aud-item">
              <span className="aud-label">{v.label}</span>
              <span className="aud-note">{v.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
