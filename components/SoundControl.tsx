"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { cue, hold, setSound, unlock, useSound } from "@/lib/audio";
import { useWelcomePlaying } from "@/lib/welcome";

// The only sound control: a small button in the corner. Sounds play only when something on the page happens.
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
    // the closing name sits at the very bottom and never reaches mid-screen, so it has its own watcher
    const end = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && cue("close")), { threshold: 0.2 });
    document.querySelectorAll("main [data-cue='close']").forEach((el) => end.observe(el));
    return () => end.disconnect();
  }, [path]);
  // sound follows the visitor: scrolling, the opening, and whatever has just come into view
  useEffect(() => {
    let lastY = scrollY, ticks = 0, stage = -1, raf = 0, card = -1;
    const all = (q: string) => [...document.querySelectorAll<HTMLElement>(q)];
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement, i = Number(el.dataset.soundI);
      if (el.dataset.sound === "company") cue("chapter", i);
      if (el.dataset.sound === "layer") cue("layer", i);
      if (el.dataset.sound === "count") cue("count");
      if (el.dataset.sound === "voice") cue("voice");
      if (el.dataset.sound === "photo") cue("photo");
      if (el.dataset.sound === "hello") cue("on");
    }), { rootMargin: "-40% 0px -40% 0px" });
    const watch = (q: string, kind: string) => all(q).forEach((el, i) => { el.dataset.sound = kind; el.dataset.soundI = String(i); seen.observe(el); });
    // wait a moment so parts that mount after the first paint are included
    const later = setTimeout(() => {
      watch("main .story > li", "company"); watch("main .ph-list > li", "layer"); watch("main .ph-nums, main .proof, main [aria-label='Results and credentials']", "count");
      watch("main [aria-label='What people who worked with me say']:not(.pv)", "voice"); watch("main .curve-view", "photo"); watch("main .closing-title", "hello");
    }, 600);
    // the phone recommendations change in place
    const changed = new MutationObserver((ms) => ms.forEach((m) => (m.target as Element).classList.contains("on") && cue("voice")));
    all("main .pv figure").forEach((f) => changed.observe(f, { attributes: true, attributeFilter: ["class"] }));
    // on wide screens the recommendations turn over beside their counter
    const counted = new MutationObserver(() => cue("voice"));
    all("main .reel-count b").forEach((b) => counted.observe(b, { childList: true, characterData: true, subtree: true }));
    // the phone project cards are swiped sideways
    const row = document.querySelector<HTMLElement>("main .wp ol");
    const swipe = () => { const a = row!.children[0] as HTMLElement, b = row!.children[1] as HTMLElement; const i = Math.round(row!.scrollLeft / (b.offsetLeft - a.offsetLeft || 1)); if (i !== card) { card = i; cue("project", i); } };
    row?.addEventListener("scroll", swipe, { passive: true });
    const move = () => {
      raf = 0;
      if (Math.abs(scrollY - lastY) > 90) { lastY = scrollY; cue("scroll", ticks++); }
      const d = document.querySelector<HTMLElement>(".dive");
      if (!d || d.offsetHeight <= innerHeight * 1.2) return;
      const p = -d.getBoundingClientRect().top / (d.offsetHeight - innerHeight);
      const now = p > 1.05 ? 3 : p > 0.78 ? 2 : p > 0.5 ? 1 : p > 0.12 ? 0 : -1;
      if (now !== stage) { stage = now; if (now >= 0 && now < 3) cue("robot", now); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(move); };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(later); seen.disconnect(); changed.disconnect(); counted.disconnect(); row?.removeEventListener("scroll", swipe); removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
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
