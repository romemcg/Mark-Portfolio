"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { welcome, useWelcomePlaying } from "@/lib/welcome";

// First screen of the homepage: the visitor chooses to hear the introduction or skip it. Once per visit.
// Replace public/img/intro-avatar.png (image) and public/audio/welcome.mp3 (voice).
const KEY = "intro";
let seen = false; // covers browsers that block storage
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function AvatarIntro() {
  const home = usePathname() === "/";
  const playing = useWelcomePlaying();
  const [show, setShow] = useState(true);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const asked = useRef(false), heard = useRef(false);

  const close = () => {
    asked.current = heard.current = false; seen = true;
    welcome.stop();
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    document.documentElement.dataset.introSeen = "1";
    setShow(false);
    window.dispatchEvent(new Event("intro-done"));
  };

  useBrowserLayoutEffect(() => {
    let stored = false;
    try { stored = !!sessionStorage.getItem(KEY); } catch {}
    setShow(!seen && !stored);
  }, [home]);

  // the recording reaching its end takes the visitor to the homepage
  useEffect(() => {
    if (playing && asked.current) heard.current = true;
    else if (!playing && heard.current) close();
  }, [playing]);

  // while the screen is up, the page behind cannot be scrolled or focused
  const open = home && show;
  useEffect(() => {
    const el = box.current;
    if (!open || !el) return;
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
      if (asked.current) welcome.stop();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div ref={box} className="avi" role="dialog" aria-modal="true" aria-label="Introduction from Mark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="avi-face" src="/img/intro-avatar.png" alt="Mark Gomez" data-playing={playing} />
      <p className="avi-title display">Hi, I&apos;m Mark.</p>
      <div className="avi-actions">
        <button type="button" disabled={playing} onClick={() => { asked.current = true; setFailed(false); welcome.start().then((ok) => { if (!ok && asked.current) setFailed(true); }); }}>
          {playing ? "Playing" : "▶ Play"}
        </button>
        <button type="button" onClick={close}>Skip</button>
      </div>
      <p className="avi-note" role="status">{failed ? "The audio could not play. Try again or skip." : ""}</p>
    </div>
  );
}
