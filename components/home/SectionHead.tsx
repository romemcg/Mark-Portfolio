import { Reveal } from "../Reveal";
export function SectionHead({ eyebrow, title, lead }: { eyebrow: string; title: React.ReactNode; lead?: React.ReactNode }) {
  return (
    <Reveal><div><p className="eyebrow">{eyebrow}</p><h2 className="display sec-title">{title}</h2>{lead && <p className="sec-lead">{lead}</p>}</div></Reveal>
  );
}
