"use client";
import { useEffect } from "react";
import { welcome, useWelcomePlaying } from "@/lib/welcome";

// Optional spoken introduction. Plays only on click, through the shared welcome audio.
export function IntroButton() {
  const playing = useWelcomePlaying();
  useEffect(() => () => welcome.stop(), []); // leaving the page never leaves audio without a stop button
  return (
    <button type="button" className="hear-intro" onClick={() => (playing ? welcome.stop() : welcome.start())}>
      <span aria-hidden>{playing ? "■" : "▶"}</span>
      {playing ? "Stop introduction" : "Hear my introduction"}
    </button>
  );
}
