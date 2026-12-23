"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { cue, hold, setSound, unlock, useSound } from "@/lib/audio";
import { useWelcomePlaying } from "@/lib/welcome";

// The only sound control: a small button in the corner. It also gives each new section its transition sound.
export function SoundControl() {
  const on = useSound(), speaking = useWelcomePlaying(), path = usePathname();
  useEffect(() => { hold("welcome", speaking); }, [speaking]);
  useEffect(() => {
    const arm = () => unlock();
    window.addEventListener("pointerdown", arm); window.addEventListener("keydown", arm);
    return () => { window.removeEventListener("pointerdown", arm); window.removeEventListener("keydown", arm); };
  }, []);
  useEffect(() => {
    let n = 0;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      if ((e.target as HTMLElement).dataset.cue === "close") cue("close"); else cue("section", n++);
    }), { rootMargin: "-45% 0px -45% 0px" });
    document.querySelectorAll("main section, main [data-cue]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return (
    <button type="button" className="sound-toggle" aria-pressed={on} onClick={() => setSound(!on)} aria-label={on ? "Turn sound off" : "Turn sound on"} title={on ? "Sound on" : "Sound off"}>
      <span aria-hidden data-on={on}><i /><i /><i /><i /></span>
    </button>
  );
}
