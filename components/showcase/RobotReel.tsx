"use client";
import { useEffect, useRef } from "react";

/* eslint-disable @next/next/no-img-element */
// An illustration of the robots first, then a digital twin. CSS drives it; this only starts and stops.
export function RobotReel({ active }: { active: boolean }) {
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = film.current!; if (active) v.play().catch(() => {}); else v.pause(); }, [active]);
  return (
    <div className={active ? "bot-reel on" : "bot-reel"}>
      <img src="/img/terminus-robots.svg" alt="Illustration of three service robots" loading="lazy" decoding="async" />
      <video ref={film} src="/passage/wide/twin.mp4" poster="/passage/wide/twin.webp" muted loop playsInline preload="none" aria-label="Digital twin model of buildings" />
    </div>
  );
}
