import { Reveal } from "../Reveal";
export function SectionHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <Reveal><div className="panel panel-head"><span aria-hidden className="scanline" /><p className="eyebrow">{eyebrow}</p><h2 className="display sec-title">{title}</h2>{lead && <p className="sec-lead">{lead}</p>}</div></Reveal>
  );
}
