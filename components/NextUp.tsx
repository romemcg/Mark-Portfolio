import Link from "next/link";
export function NextUp({ label, title, text, href }: { label: string; title: string; text: string; href: string }) {
  return (
    <aside className="mt-12">
      <Link href={href} className="card group block p-6 md:p-8">
        <p className="mono text-[.68rem] uppercase tracking-widest text-accent">{label}</p>
        <p className="display mt-2 text-2xl md:text-3xl">{title} <span aria-hidden className="inline-block text-accent transition group-hover:translate-x-1">→</span></p>
        <p className="mt-2 line-clamp-2 text-sm text-soft">{text}</p>
      </Link>
      <p className="mt-4 text-sm text-soft">Evaluating me for a role? <Link href="/recruiter/" className="font-semibold text-accent">Open the Recruiter view</Link></p>
    </aside>
  );
}
