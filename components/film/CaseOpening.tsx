"use client";
import { useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";

// Case study opening: the title leads, then the cover rises toward the reader as they scroll.
export function CaseOpening({ category, title, context, children }: { category: string; title: string; context: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, "pin");
  return (
    <section ref={ref} className="opening">
      <div className="opening-pin">
        <p className="eyebrow">{category}</p>
        <h1 className="mt-4">{title}</h1>
        <p className="ctx">{context}</p>
        <div className="opening-art">{children}</div>
      </div>
    </section>
  );
}
