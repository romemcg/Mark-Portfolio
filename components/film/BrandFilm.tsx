"use client";
import { useEffect, useRef, useState } from "react";
import { useScrollProgress } from "./useScrollProgress";
import { hold } from "@/lib/audio";

// "Connected Intelligence": the film opens out of a narrow window as the reader scrolls, between two words that
// part to make room. Files go in public/film/ (see that folder's README); until then a still stands in.
export function BrandFilm({ webm, mp4, poster }: { webm?: string; mp4?: string; poster?: string }) {
  const ref = useRef<HTMLElement>(null), video = useRef<HTMLVideoElement>(null);
  const [ratio, setRatio] = useState(16 / 9), [loud, setLoud] = useState(false);
  const [playing, setPlaying] = useState(false);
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
    v.muted = !next; void v.play().catch(() => {}); setLoud(next); hold("film", next);
  };
  return (
    <section ref={ref} className="film night" aria-label="Brand film: Connected Intelligence">
      <div className="film-pin">
        <div className="film-window" style={{ ["--ar" as string]: ratio }}>
          {has ? (
            <video ref={video} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} aria-label="Connected Intelligence, a film of city, machines, sensors, control room and night skyline" muted loop playsInline preload="metadata" poster={poster}>
              {webm && <source src={webm} type="video/webm" />}
              {mp4 && <source src={mp4} type="video/mp4" />}
            </video>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/img/mark-venue.webp" alt="" loading="lazy" />
          )}
        </div>
        {has ? (
          <div className="film-bar" role="group" aria-label="Film controls">
            <button type="button" onClick={() => { const v = video.current!; if (v.paused) void v.play().catch(() => {}); else v.pause(); }}>{playing ? "Pause" : "Play"}</button>
            <button type="button" aria-pressed={loud} onClick={toggle}>{loud ? "Mute" : "Sound on"}</button>
            <button type="button" onClick={() => { const v = video.current!; v.currentTime = 0; void v.play().catch(() => {}); }}>Replay</button>
          </div>
        ) : <p className="film-note">Film coming soon</p>}
      </div>
    </section>
  );
}
