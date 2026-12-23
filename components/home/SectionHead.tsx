import { Reveal } from "../Reveal";
// A "|" in a title marks where the accent line starts.
export function SectionHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  const [a, b] = title.split("|");
  return (
    <Reveal><div><p className="eyebrow">{eyebrow}</p><h2 className="display sec-title">{a}{b && <span className="hi">{b}</span>}</h2>{lead && <p className="sec-lead">{lead}</p>}</div></Reveal>
  );
}
