"use client";
import { useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";

// The header name, written large as the page ends.
export function Signature() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, "pass");
  return (
    <div ref={ref} className="signature" aria-hidden data-cue="close">
      <span>{[..."Mark Gomez"].map((ch, i) => <em key={i} style={{ ["--c" as string]: i }}>{ch === " " ? "\u00a0" : ch}</em>)}<b>.</b></span><i />
    </div>
  );
}
