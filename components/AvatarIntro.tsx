"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { hold } from "@/lib/audio";
import { welcome } from "@/lib/welcome";

// First screen of the homepage: the visitor chooses to hear the introduction or skip it. Once per visit.
// Videos: public/video/intro-desktop.mp4 (16:9, landscape) and intro-mobile.mp4 (9:16, portrait), each with a .jpg still.
const KEY = "intro";
let seen = false; // covers browsers that block storage
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function AvatarIntro() {
  const home = usePathname() === "/";
  const [playing, setPlaying] = useState(false);
  const [shape, setShape] = useState<"desktop" | "mobile">();
  const video = useRef<HTMLVideoElement>(null);
  const [show, setShow] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const close = () => {
    if (leaving) return;
    seen = true;
    video.current?.pause(); setPlaying(false);
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    const done = () => { document.documentElement.dataset.introSeen = "1"; setShow(false); window.dispatchEvent(new Event("intro-done")); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
    setLeaving(true); // the screen lifts away to reveal the homepage
    setTimeout(done, 550);
  };

  useBrowserLayoutEffect(() => {
    let stored = false;
    try { stored = !!sessionStorage.getItem(KEY); } catch {}
    setShow(!seen && !stored);
  }, [home]);

  // site sound stays quiet while the introduction speaks
  useEffect(() => { hold("intro-video", playing); return () => hold("intro-video", false); }, [playing]);

  // while the screen is up, the page behind cannot be scrolled or focused
  const open = home && show;
  useEffect(() => {
    const el = box.current;
    if (!open || !el) return;
    welcome.stop();
    setShape(matchMedia("(orientation: portrait)").matches ? "mobile" : "desktop"); // fixed for this viewing, so turning the phone never restarts it
    const behind = Array.from(el.parentElement!.children).filter((n): n is HTMLElement => n !== el && n instanceof HTMLElement && !n.inert);
    behind.forEach((n) => { n.inert = true; });
    document.documentElement.style.overflow = "hidden";
    el.querySelector("button")?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", key);
    return () => {
      behind.forEach((n) => { n.inert = false; });
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", key);
    };
  }, [open]);

  if (!open) return null;
  return (
    <div ref={box} className="avi" role="dialog" aria-modal="true" aria-label="Introduction from Mark" data-leaving={leaving}>
      <div className="avi-head">
        <p className="eyebrow">Introduction</p>
        <p className="avi-title">Hi, I&apos;m Mark.</p>
        <p className="avi-sub">Product, built end to end.</p>
      </div>
      <div className="avi-frame" data-playing={playing}>
        <div className="avi-screen">
          {shape && <video ref={video} className="avi-video" src={`/video/intro-${shape}.mp4`} poster={`/video/intro-${shape}.jpg`} preload="auto" playsInline aria-label="Mark introducing himself"
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={close} onError={() => setFailed(true)}
            onTimeUpdate={(e) => { const v = e.currentTarget; if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`; }} />}
          <i ref={bar} className="avi-bar" aria-hidden />
        </div>
      </div>
      <div className="avi-actions">
        <button type="button" disabled={playing} onClick={() => { setFailed(false); video.current?.play().catch(() => setFailed(true)); }}>
          {playing ? "Playing" : "▶ Play"}
        </button>
        <button type="button" onClick={close}>Skip</button>
      </div>
      <p className="avi-note" role="status">{failed ? "The video could not play. Try again or skip." : ""}</p>
    </div>
  );
}
