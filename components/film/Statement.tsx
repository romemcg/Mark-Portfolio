"use client";
import { useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";

// A sentence that inks in word by word as it is read, used to lead from one chapter to the next.
export function Statement({ text, accent = 0 }: { text: string; accent?: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useScrollProgress(ref, "pass");
  const words = text.split(" ");
  return (
    <p ref={ref} className="statement wrap" style={{ ["--n" as string]: words.length }}>
      {words.map((w, i) => <span key={i} style={{ ["--w" as string]: i }} className={i >= words.length - accent ? "hot" : undefined}>{w} </span>)}
    </p>
  );
}
