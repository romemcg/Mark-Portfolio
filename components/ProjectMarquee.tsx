import Link from "next/link";
import { projects } from "@/content/data";
import { projectVisual } from "@/content/visuals";

// Every other project, moving sideways without end. The list is printed twice so the loop has no seam; hover or focus pauses it.
export function ProjectMarquee({ skip }: { skip: string }) {
  const items = projects
    .filter((p) => p.slug !== skip)
    .map((p) => ({ p, src: projectVisual[p.slug]?.src ?? p.gallery?.[0]?.src }))
    .filter((x) => x.src);
  return (
    <aside className="mq" aria-label="Other projects">
      <p className="mq-head">More projects</p>
      <div className="mq-view">
        <ul className="mq-run" style={{ animationDuration: `${items.length * 6}s` }}>
          {[0, 1].flatMap((copy) => items.map(({ p, src }) => (
            <li key={`${copy}-${p.slug}`} aria-hidden={copy === 1 || undefined}>
              <Link href={`/projects/${p.slug}/`} tabIndex={copy ? -1 : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" decoding="async" />
                <span>{p.name}</span>
              </Link>
            </li>
          )))}
        </ul>
      </div>
      <p className="wrap mt-4 text-sm text-soft">Evaluating me for a role? <Link href="/recruiter/" className="font-semibold text-accent">Open the Recruiter view</Link></p>
    </aside>
  );
}
