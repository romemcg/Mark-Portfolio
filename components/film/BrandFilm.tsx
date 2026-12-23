"use client";
import { useEffect, useRef, useState } from "react";
import { useScrollProgress } from "./useScrollProgress";
import { hold } from "@/lib/audio";

// "Connected Intelligence": the film opens out of a narrow window as the reader scrolls, between two words that
// part to make room. Files go in public/film/ (see that folder's README); until then a still stands in.
// one line per passage of the film, timed to its cuts (seconds)
const passages: [number, string][] = [[0, "A city, awake."], [4.5, "Everything moves."], [8, "Machines work."], [11, "Sensors notice."], [17.5, "Signals become a picture."], [21, "The picture becomes a model."], [25, "People decide."], [28.5, "The city answers."]];

export function BrandFilm({ webm, mp4, poster }: { webm?: string; mp4?: string; poster?: string }) {
  const ref = useRef<HTMLElement>(null), video = useRef<HTMLVideoElement>(null);
  const [ratio, setRatio] = useState(16 / 9), [loud, setLoud] = useState(false);
  const [passage, setPassage] = useState(0);
  const has = !!(webm || mp4);
  useScrollProgress(ref, "pin");
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const size = () => { if (v.videoWidth) setRatio(v.videoWidth / v.videoHeight); };
    v.addEventListener("loadedmetadata", size); size();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!calm) void v.play().catch(() => {}); }
      else { v.pause(); v.muted = true; setLoud(false); hold("film", false); }
    }, { threshold: 0.2 });
    io.observe(v);
    return () => { io.disconnect(); v.removeEventListener("loadedmetadata", size); hold("film", false); };
  }, []);
  const toggle = () => {
    const v = video.current!, next = !loud;
    if (next) v.currentTime = 0;
    v.muted = !next; void v.play().catch(() => {}); setLoud(next); hold("film", next);
  };
  return (
    <section ref={ref} className="film night" aria-label="Brand film: Connected Intelligence">
      <div className="film-pin">
        <p className="film-word film-word-a" aria-hidden>Connected</p>
        <div className="film-window" style={{ ["--ar" as string]: ratio }}>
          {has ? (
            <video ref={video} onTimeUpdate={(e) => { const t = e.currentTarget.currentTime; setPassage(passages.findLastIndex(([s]) => t >= s)); }} muted loop playsInline preload="metadata" poster={poster}>
              {webm && <source src={webm} type="video/webm" />}
              {mp4 && <source src={mp4} type="video/mp4" />}
            </video>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/img/mark-venue.webp" alt="" loading="lazy" />
          )}
        </div>
        {has && <p key={passage} className="film-line" aria-hidden>{passages[Math.max(0, passage)][1]}</p>}
        <p className="film-word film-word-b" aria-hidden><i>Intelligence</i></p>
        {has ? <button type="button" className="btn btn-ghost film-sound" aria-pressed={loud} onClick={toggle}>{loud ? "Mute the film" : "Watch with sound"}</button> : <p className="film-note">Film coming soon</p>}
      </div>
    </section>
  );
}
