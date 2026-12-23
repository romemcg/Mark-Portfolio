"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SignatureArt, SIGNATURE_BOX, SIGNATURE_STOPS } from "./SignatureMark";

// The signature is typed one character at a time behind a blinking blue cursor, holds, then starts again.
export function Wordmark({ onClick, large }: { onClick?: () => void; large?: boolean }) {
  const [typed, setTyped] = useState(11);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let n = 0, id = 0;
    const step = () => {
      setTyped(n); setLive(true);
      const wait = n === 11 ? 5200 : n === 0 ? 500 : 190;
      n = n === 11 ? 0 : n + 1;
      id = window.setTimeout(step, wait);
    };
    step();
    return () => window.clearTimeout(id);
  }, []);
  const x = typed ? SIGNATURE_STOPS[typed - 1] : 0;
  return (
    <Link href="/" onClick={onClick} aria-label="Mark Gomez, home" className={`wordmark ${large ? "wordmark-large" : ""}`}>
      <SignatureArt size="small" typed={typed} />
      {live && <span aria-hidden className="wordmark-caret" data-idle={typed === 11 || typed === 0} style={{ left: `${(x / SIGNATURE_BOX.width) * 100}%` }} />}
    </Link>
  );
}
