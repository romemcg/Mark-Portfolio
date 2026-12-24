"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { cue, hold, setSound, unlock, useSound } from "@/lib/audio";
import { useWelcomePlaying } from "@/lib/welcome";

// The only sound control: a small button in the corner. It also gives each new section its transition sound.
export function SoundControl() {
  const on = useSound(), speaking = useWelcomePlaying(), path = usePathname();
  const [ready, setReady] = useState(false);
  // the invitation belongs to the first screen; further down the header button does the job
  useEffect(() => {
    const top = () => setReady(window.scrollY < window.innerHeight * 0.7);
    top(); window.addEventListener("scroll", top, { passive: true });
    return () => window.removeEventListener("scroll", top);
  }, [path]);
  useEffect(() => { hold("welcome", speaking); }, [speaking]);
  useEffect(() => {
    const arm = () => unlock();
    const kinds = ["pointerdown", "touchend", "click", "keydown"];
    kinds.forEach((k) => window.addEventListener(k, arm));
    return () => kinds.forEach((k) => window.removeEventListener(k, arm));
  }, []);
  useEffect(() => {
    let n = 0;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      cue("section", n++);
    }), { rootMargin: "-45% 0px -45% 0px" });
    document.querySelectorAll("main section").forEach((el) => io.observe(el));
    // the closing name sits at the very bottom and never reaches mid-screen, so it has its own watcher
    const end = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && cue("close")), { threshold: 0.2 });
    document.querySelectorAll("main [data-cue='close']").forEach((el) => end.observe(el));
    return () => { io.disconnect(); end.disconnect(); };
  }, [path]);
  // the invitation waits until the first screen has been read, so it never covers the opening buttons
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    const read = () => setMoved(scrollY > 160);
    read(); addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, [path]);
  return (
    <>
    {ready && moved && !on && !speaking && createPortal(<button type="button" className="sound-invite" onClick={() => setSound(true)}><i aria-hidden />Turn on sound</button>, document.body)}
    <button type="button" className="sound-toggle" aria-pressed={on} onClick={() => setSound(!on)} aria-label={on ? "Turn sound off" : "Turn sound on"} title={on ? "Sound on" : "Sound off"}>
      <span aria-hidden data-on={on}><i /><i /><i /><i /></span>
    </button>
    </>
  );
}
