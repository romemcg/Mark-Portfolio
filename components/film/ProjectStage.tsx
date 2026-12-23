"use client";
import { useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";

/* eslint-disable @next/next/no-img-element */
// Each project page opens on its own screens: the lid tilts up and the other views swing in from the sides.
export function ProjectStage({ shots, kind }: { shots: { src: string; alt: string }[]; kind: "laptop" | "wall" | "lens" }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, "pass");
  const [main, ...rest] = shots;
  return (
    <div ref={ref} className={`pstage pstage-${kind}`}>
      <figure className="pstage-main"><img src={main.src} alt={main.alt} /></figure>
      {rest.slice(0, kind === "wall" ? 4 : 2).map((s, i) => <img key={s.src} src={s.src} alt="" loading="lazy" className={`pstage-side pstage-side-${i}`} />)}
    </div>
  );
}
