"use client";
import { useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";
import { SignatureArt } from "../SignatureMark";

// The header signature, written large as the page ends.
export function Signature() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, "pass");
  return (
    <div ref={ref} className="signature" aria-hidden data-cue="close">
      <SignatureArt size="large" />
    </div>
  );
}
