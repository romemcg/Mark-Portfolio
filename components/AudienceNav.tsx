import Link from "next/link";

const views = [
  { id: "recruiter", href: "/recruiter/", label: "Recruiter", big: "60s", hook: "Is he the fit? Find out before your coffee cools.", note: "Fit in 60 seconds" },
  { id: "hiring", href: "/hiring-manager/", label: "Hiring manager", big: "Why", hook: "The calls I made, and what happened after.", note: "Decisions and results" },
  { id: "technical", href: "/technical/", label: "Technical leader", big: "How", hook: "Open the stack, from the sensor upward.", note: "Architecture and builds" },
];

export function AudienceNav({ on }: { on: string }) {
  return (
    <nav aria-label="Choose your view" className={`wrap aud-wrap ${on ? "aud-compact" : ""}`}>
      {on ? <p className="aud-eye">Choose your view</p> : <><p className="aud-eye">Choose your view</p><p className="aud-title">Same work. <em>Three ways in.</em> Which one are you?</p></>}
      <ul className="aud">
        {views.map((v) => (
          <li key={v.id}>
            <Link href={v.href} aria-current={on === v.id ? "page" : undefined} className="aud-item">
              <span className="aud-big" aria-hidden>{v.big}</span>
              <span className="aud-label">{v.label} <i aria-hidden>→</i></span>
              <span className="aud-note">{on ? v.note : v.hook}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
