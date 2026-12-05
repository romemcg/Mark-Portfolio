import { Reveal } from "@/components/Reveal";
import { now, recommendations } from "@/content/data";

export function NowAndVoices() {
  const cols: [string, string[]][] = [["Building", now.building], ["Learning", now.learning], ["Recently completed", now.recent]];
  return (
    <>
      <section id="now" className="wrap sec scroll-mt-20">
        <p className="eyebrow">Now</p><h2 className="display sec-title">What I am doing right now.</h2><p className="sec-lead">{now.focus}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">{cols.map(([t, items]) => <Reveal key={t}><div className="card h-full p-6"><h3 className="display text-xl">{t}</h3><ul className="mt-3 space-y-2 text-sm">{items.map((i) => <li key={i}>{i}</li>)}</ul></div></Reveal>)}</div>
      </section>
      <section id="recommendations" className="wrap sec scroll-mt-20">
        <p className="eyebrow">Recommendations</p><h2 className="display sec-title">What people say.</h2><p className="sec-lead">As written on LinkedIn.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">{recommendations.map((r) => (
          <figure key={r.name} className="card flex h-full flex-col p-6"><blockquote className="flex-1 text-sm leading-relaxed">&ldquo;{r.quote}&rdquo;</blockquote><figcaption className="mt-4 text-sm text-soft"><b className="text-ink">{r.name}</b>, {r.role}, {r.org}</figcaption></figure>
        ))}</div>
      </section>
    </>
  );
}
