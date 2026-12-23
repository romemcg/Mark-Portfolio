"use client";
import { useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";

// The header name, written large as the page ends.
export function Signature() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, "pass");
  return (
    <div ref={ref} className="signature" aria-hidden>
      <span>Mark Gomez<b>.</b></span><i />
    </div>
  );
}
