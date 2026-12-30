"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { welcome, useWelcomePlaying } from "@/lib/welcome";

// Fallback for visitors who skipped the intro without starting the welcome: a small card on the home page.
const KEY = "welcome-seen";

export function WelcomeAudio() {
  const path = usePathname();
  const playing = useWelcomePlaying();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (path !== "/" || window.matchMedia("(max-width: 767px)").matches) { setShow(false); return; }
    try { if (localStorage.getItem(KEY) === "1") return; } catch {}
    let t: ReturnType<typeof setTimeout>;
    const reveal = () => { clearTimeout(t); t = setTimeout(() => setShow(true), 900); };
    let introPending = false;
    try { introPending = !sessionStorage.getItem("intro"); } catch {}
    if (introPending) window.addEventListener("intro-done", reveal, { once: true }); else reveal();
    return () => { clearTimeout(t); window.removeEventListener("intro-done", reveal); };
  }, [path]);

  // resolve the welcome near entry: once the reader scrolls on, the card gets out of the way
  useEffect(() => {
    if (!show || playing) return;
    const away = () => { if (window.scrollY > window.innerHeight * 0.6) setShow(false); };
    window.addEventListener("scroll", away, { passive: true });
    return () => window.removeEventListener("scroll", away);
  }, [show, playing]);

  useEffect(() => { if (playing) try { localStorage.setItem(KEY, "1"); } catch {} }, [playing]);
  useEffect(() => () => welcome.stop(), []);

  const close = () => { welcome.stop(); try { localStorage.setItem(KEY, "1"); } catch {} setShow(false); };
  if (!show && !playing) return null;
  if (path !== "/") return null;
  return (
    <div role="region" aria-label="Welcome message" className="welcome-card fixed bottom-24 left-4 z-40 max-w-[300px] rounded-2xl border border-line bg-card/95 p-4 text-ink shadow-xl backdrop-blur md:bottom-6 md:left-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium">{playing ? "Welcome to my portfolio" : "Want a 20 second welcome?"}</p>
        <button onClick={close} aria-label="Dismiss welcome" className="-mr-1 -mt-1 rounded-md px-1.5 text-lg leading-none opacity-60 hover:opacity-100">×</button>
      </div>
      <button onClick={() => (playing ? welcome.stop() : welcome.start())} className="mt-3 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-onaccent hover:opacity-90">{playing ? "Stop" : "Play"}</button>
    </div>
  );
}
