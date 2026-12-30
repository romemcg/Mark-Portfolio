"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { hold } from "@/lib/audio";
import { welcome } from "@/lib/welcome";

// First screen of the homepage: the visitor chooses to hear the introduction or skip it. Once per visit.
// Phones only for now (desktop keeps the earlier intro). Video: public/video/intro-mobile.mp4 (9:16) with a .jpg first frame.
const KEY = "intro";
let seen = false; // covers browsers that block storage
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function AvatarIntro() {
  const home = usePathname() === "/";
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const [show, setShow] = useState(true);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const close = () => {
    seen = true;
    video.current?.pause(); setPlaying(false);
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    document.documentElement.dataset.introSeen = "1";
    setShow(false);
    window.dispatchEvent(new Event("intro-done"));
  };

  useBrowserLayoutEffect(() => {
    let stored = false;
    try { stored = !!sessionStorage.getItem(KEY); } catch {}
    setShow(!seen && !stored && matchMedia("(max-width: 767px)").matches);
  }, [home]);

  // site sound stays quiet while the introduction speaks
  useEffect(() => { hold("intro-video", playing); return () => hold("intro-video", false); }, [playing]);

  // while the screen is up, the page behind cannot be scrolled or focused
  const open = home && show;
  useEffect(() => {
    const el = box.current;
    if (!open || !el) return;
    welcome.stop();
    setReady(true);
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
    <div ref={box} className="avi" role="dialog" aria-modal="true" aria-label="Introduction from Mark">
      {ready && <video ref={video} className="avi-video" src="/video/intro-mobile.mp4" poster="/video/intro-mobile.jpg" preload="auto" playsInline aria-label="Mark introducing himself"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={close} onError={() => setFailed(true)} />}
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
