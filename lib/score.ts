// Original sound identity, synthesised: no samples, no downloads. Pure functions of (context, output, time),
// so the live site and the offline soundtrack for recordings are built from exactly the same code.
export type Cue = "on" | "section" | "project" | "plate" | "transform" | "layer" | "chapter" | "photo" | "close";

const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
function noise(c: BaseAudioContext) {
  let b = noiseCache.get(c);
  if (!b) {
    b = c.createBuffer(2, c.sampleRate * 3, c.sampleRate);
    let seed = 7;
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < d.length; i++) { seed = (seed * 16807) % 2147483647; d[i] = (seed / 2147483647) * 2 - 1; } }
    noiseCache.set(c, b);
  }
  return b;
}
function env(c: BaseAudioContext, out: AudioNode, t: number, peak: number, att: number, rel: number, pan = 0, panTo = pan) {
  const g = c.createGain(), p = c.createStereoPanner();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + att + rel);
  p.pan.setValueAtTime(pan, t); p.pan.linearRampToValueAtTime(panTo, t + att + rel);
  g.connect(p); p.connect(out); return g;
}
function tone(c: BaseAudioContext, out: AudioNode, t: number, f: number, peak: number, att: number, rel: number, pan = 0, to = f, type: OscillatorType = "sine") {
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + att + rel);
  o.connect(env(c, out, t, peak, att, rel, pan)); o.start(t); o.stop(t + att + rel + 0.05);
}
/** A band of air moving across the stereo field. */
function sweep(c: BaseAudioContext, out: AudioNode, t: number, from: number, to: number, peak: number, dur: number, pan: number) {
  const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = noise(c); f.type = "bandpass"; f.Q.value = 1.4;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  s.connect(f); f.connect(env(c, out, t, peak, dur * 0.55, dur * 0.45, -pan, pan)); s.start(t, (from % 100) / 60, dur + 0.05);
}

// One musical family (D major, low and soft) so every moment sounds like the same instrument.
const D = 146.83, E = 164.81, Fs = 185, A = 220, B = 246.94;
const lastVoice = new WeakMap<BaseAudioContext, GainNode>();
/** A felt-like note: a sine with a faint octave, slow enough in attack never to click or beep. */
function note(c: BaseAudioContext, out: AudioNode, t: number, f: number, peak: number, rel: number, pan = 0) {
  tone(c, out, t, f, peak, 0.06, rel, pan);
  tone(c, out, t, f * 2, peak * 0.16, 0.09, rel * 0.6, pan);
}

export function playCue(c: BaseAudioContext, out: AudioNode, name: Cue, t: number, i = 0) {
  // Only one moment is heard at a time: the previous one falls away as the next begins.
  const before = lastVoice.get(c), bus = c.createGain();
  if (before) { before.gain.setValueAtTime(1, t); before.gain.setTargetAtTime(0, t, 0.09); }
  lastVoice.set(c, bus); bus.connect(out);
  const scale = [D, E, Fs, A, B];
  if (name === "on") { note(c, bus, t, D * 2, 0.07, 0.9, -0.2); note(c, bus, t + 0.14, A * 2, 0.05, 1.1, 0.2); }
  if (name === "section") { // a rising whoosh, a soft low landing and a glint
    sweep(c, bus, t, 220, 2600, 0.085, 1.0, i % 2 ? -0.6 : 0.6);
    tone(c, bus, t + 0.55, D * 1.5, 0.1, 0.02, 0.9, 0, D * 0.75);
    note(c, bus, t + 0.6, scale[i % 5] * 4, 0.025, 0.8, i % 2 ? 0.5 : -0.5);
  }
  if (name === "project") note(c, bus, t, scale[i % 5] * 2, 0.04, 0.45, ((i % 5) - 2) / 6);
  if (name === "plate") { note(c, bus, t, A, 0.055, 0.5); sweep(c, bus, t, 600, 1400, 0.025, 0.4, 0.3); }
  if (name === "transform") { sweep(c, bus, t, 180, 1500, 0.07, 1.4, 0.4); tone(c, bus, t, D, 0.09, 0.6, 1.1); }
  if (name === "layer") note(c, bus, t, scale[i % 5], 0.06, 0.35, (i - 2) / 6);
  if (name === "chapter") { note(c, bus, t, scale[i % 5], 0.075, 1.3, i % 2 ? 0.25 : -0.25); sweep(c, bus, t, 300, 1100, 0.035, 0.9, 0.4); }
  if (name === "photo") note(c, bus, t, A * 2, 0.03, 0.3);
  if (name === "close") [D, A, D * 2, Fs * 2].forEach((f, k) => tone(c, bus, t + k * 0.12, f, 0.045, 0.6, 2.4, (k - 1.5) / 4));
}

/** The quiet atmosphere underneath: a slow open chord with moving air. Returns a function that fades it out. */
export function playBed(c: BaseAudioContext, out: AudioNode, t: number) {
  const g = c.createGain(), lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 620;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 3); lp.connect(g); g.connect(out);
  const stops: AudioScheduledSourceNode[] = [];
  [[73.42, 0.03], [110, 0.02], [146.83, 0.01]].forEach(([f, v], k) => {
    const o = c.createOscillator(), a = c.createGain(), l = c.createOscillator(), depth = c.createGain();
    o.frequency.value = f; a.gain.value = v; l.frequency.value = 0.05 + k * 0.023; depth.gain.value = v * 0.6;
    l.connect(depth); depth.connect(a.gain); o.connect(a); a.connect(lp); o.start(t); l.start(t); stops.push(o, l);
  });
  const s = c.createBufferSource(), bp = c.createBiquadFilter(), a = c.createGain(), l = c.createOscillator(), depth = c.createGain();
  s.buffer = noise(c); s.loop = true; bp.type = "bandpass"; bp.frequency.value = 520; bp.Q.value = 0.8; a.gain.value = 0.006;
  l.frequency.value = 0.07; depth.gain.value = 260; l.connect(depth); depth.connect(bp.frequency);
  s.connect(bp); bp.connect(a); a.connect(g); s.start(t); l.start(t); stops.push(s, l);
  return (at: number) => { g.gain.setTargetAtTime(0.0001, at, 0.25); stops.forEach((n) => n.stop(at + 1.5)); };
}
