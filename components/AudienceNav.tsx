import Link from "next/link";
const views = [
  { id: "recruiter", href: "/recruiter/", label: "Recruiter", note: "Fit in 60 seconds" },
  { id: "hiring", href: "/hiring-manager/", label: "Hiring manager", note: "Decisions and results" },
  { id: "technical", href: "/technical/", label: "Technical leader", note: "Architecture and builds" },
];
export function AudienceNav({ on }: { on: string }) {
  return (
    <nav aria-label="Choose your view" className="wrap">
      <ul className="grid grid-cols-3 gap-2 sm:gap-3">
        {views.map((v) => (
          <li key={v.id}><Link href={v.href} aria-current={on === v.id ? "page" : undefined} className={`card block h-full p-3 sm:p-4 ${on === v.id ? "!border-accent" : ""}`}>
            <span className="block text-sm font-semibold leading-tight">{v.label}</span><span className="mt-1 hidden text-xs text-soft sm:block">{v.note}</span>
          </Link></li>
        ))}
      </ul>
    </nav>
  );
}
