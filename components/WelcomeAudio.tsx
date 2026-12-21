"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Browsers block sound until the visitor interacts, so the welcome is opt in: a small card on the home page.
// It plays /audio/welcome.mp3 (Mark's own recording) when that file exists, and falls back to the browser voice.
const script =
  "Hi, welcome to my portfolio. I'm Mark Gomez, a technical product manager and product owner with about six years in IoT, AIoT and digital twin platforms. I take smart building and smart city products from first requirements to live delivery, working with vendors, engineers and clients across the UAE. Try the layer stack on this page to see how a sensor reading becomes a decision, then have a look at the case studies. Thanks for stopping by.";
const KEY = "welcome-seen";

export function WelcomeAudio() {
  const path = usePathname();
  const [show, setShow] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState(false); // true while the browser voice is reading the script
  const el = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (path !== "/") { setShow(false); return; }
    let seen = false;
    try { seen = localStorage.getItem(KEY) === "1"; } catch {}
    if (seen) return;
    let t: ReturnType<typeof setTimeout>;
    const reveal = () => { clearTimeout(t); t = setTimeout(() => setShow(true), 900); };
    let introPending = false;
    try { introPending = !sessionStorage.getItem("intro"); } catch {}
    if (introPending) window.addEventListener("intro-done", reveal, { once: true }); else reveal();
    return () => { clearTimeout(t); window.removeEventListener("intro-done", reveal); };
  }, [path]);

  useEffect(() => () => { window.speechSynthesis?.cancel(); el.current?.pause(); }, []);

  const stop = () => { window.speechSynthesis?.cancel(); el.current?.pause(); setPlaying(false); };
  const speak = () => {
    const synth = window.speechSynthesis;
    if (!synth) return setPlaying(false);
    setVoice(true);
    const u = new SpeechSynthesisUtterance(script);
    const v = synth.getVoices().find((x) => /^en(-|_)(GB|US|AU)/i.test(x.lang) && /natural|premium|enhanced|google|samantha|daniel/i.test(x.name)) ?? synth.getVoices().find((x) => x.lang.startsWith("en"));
    if (v) u.voice = v;
    u.rate = 0.98;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    synth.cancel(); synth.speak(u);
  };
  const play = () => {
    try { localStorage.setItem(KEY, "1"); } catch {}
    setPlaying(true);
    const a = new Audio("/audio/welcome.mp3");
    el.current = a;
    a.onended = () => setPlaying(false);
    a.onerror = speak; // no recording uploaded yet: use the browser voice
    a.play().catch(speak);
  };
  const close = () => { stop(); try { localStorage.setItem(KEY, "1"); } catch {} setShow(false); };

  if (!show) return null;
  return (
    <div role="region" aria-label="Welcome message" className="fixed bottom-24 left-4 z-40 max-w-[300px] rounded-2xl border border-line bg-card/95 text-ink p-4 shadow-xl backdrop-blur md:bottom-6 md:left-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium">{playing ? "Welcome to my portfolio" : "Want a 20 second welcome?"}</p>
        <button onClick={close} aria-label="Dismiss welcome" className="-mr-1 -mt-1 rounded-md px-1.5 text-lg leading-none opacity-60 hover:opacity-100">×</button>
      </div>
      {playing && voice && <p className="mt-2 text-xs leading-relaxed opacity-75">{script}</p>}
      <button onClick={playing ? stop : play} className="mt-3 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-onaccent hover:opacity-90">{playing ? "Stop" : "Play"}</button>
    </div>
  );
}
