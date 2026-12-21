"use client";
import { useSyncExternalStore } from "react";

// One shared audio element so the welcome keeps playing when the intro overlay closes.
let a: HTMLAudioElement | null = null;
let playing = false;
const subs = new Set<() => void>();
const set = (v: boolean) => { playing = v; subs.forEach((f) => f()); };

export const welcome = {
  // Resolves true if playback started. Browsers refuse this without a tap or click, so false is normal on first load.
  start(): Promise<boolean> {
    if (typeof window === "undefined") return Promise.resolve(false);
    if (!a) { a = new Audio("/audio/welcome.mp3"); a.preload = "auto"; a.onended = () => set(false); a.onpause = () => set(false); }
    a.currentTime = 0;
    return a.play().then(() => { set(true); return true; }, () => false);
  },
  stop() { if (a) { a.pause(); a.currentTime = 0; } set(false); },
};
export const useWelcomePlaying = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => playing, () => false);
