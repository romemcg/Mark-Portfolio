"use client";
import { useSyncExternalStore } from "react";
import { playBed, playCue, type Cue } from "./score";

// One controller for all site sound. Off until the visitor turns it on; the choice is remembered.
// Anything with its own soundtrack (the welcome narration) holds it silent so two never overlap.
const KEY = "sound-on";
let ctx: AudioContext | null = null, master: GainNode | null = null, stopBed: ((t: number) => void) | null = null;
let on = false, loaded = false;
const holds = new Set<string>(), last: Partial<Record<Cue, number>> = {}, subs = new Set<() => void>();
const gap: Partial<Record<Cue, number>> = { section: 2500, project: 500, plate: 1500, transform: 1500, layer: 160, chapter: 900, close: 8000 };

function tail(c: AudioContext) {
  const n = Math.round(c.sampleRate * 1.8), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3 * 0.5; }
  return b;
}
function load() { if (loaded || typeof window === "undefined") return; loaded = true; try { on = localStorage.getItem(KEY) === "1"; } catch {} }
function apply() {
  if (!ctx || !master) return;
  const live = on && !holds.size && !document.hidden;
  master.gain.setTargetAtTime(live ? 2.6 : 0, ctx.currentTime, 0.12);
  if (live && !stopBed) stopBed = playBed(ctx, master, ctx.currentTime);
  if (!on && stopBed) { stopBed(ctx.currentTime); stopBed = null; }
}
/** Browsers only allow audio after a tap or key press, so this is called from one. */
export function unlock() {
  load();
  if (!on) return;
  if (!ctx) {
    ctx = new AudioContext();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0; master.connect(comp);
    // a short hall behind everything, so each moment has size
    const hall = ctx.createConvolver(), wet = ctx.createGain(); wet.gain.value = 0.32; hall.buffer = tail(ctx); master.connect(hall); hall.connect(wet); wet.connect(comp);
    // iPhone: the visitor asked for sound, so the silent switch should not swallow it
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (session) session.type = "playback";
    document.addEventListener("visibilitychange", () => { apply(); if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()); });
  }
  void ctx.resume(); apply();
}
export function setSound(v: boolean) {
  load(); on = v; try { localStorage.setItem(KEY, v ? "1" : "0"); } catch {}
  if (v) { unlock(); cue("on"); } else apply();
  subs.forEach((f) => f());
}
export function hold(reason: string, held: boolean) { if (held) holds.add(reason); else holds.delete(reason); apply(); }
export function cue(name: Cue, i = 0) {
  if (typeof window === "undefined") return;
  const now = performance.now();
  if (now - (last[name] ?? -1e9) < (gap[name] ?? 40)) return;
  // the page passing a section never talks over a moment that has just played
  if (name === "section" && Object.values(last).some((at) => now - at! < 1600)) return;
  last[name] = now;
  // a log of what was asked for, used to lay the same sounds onto silent screen recordings
  (window as unknown as { __cues?: [string, number, number][] }).__cues?.push([name, now, i]);
  if (on && ctx && master && !holds.size && !document.hidden) playCue(ctx, master, name, ctx.currentTime + 0.01, i);
}
export const useSound = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => { load(); return on; }, () => false);
