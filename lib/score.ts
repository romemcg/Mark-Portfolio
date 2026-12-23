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

export function playCue(c: BaseAudioContext, out: AudioNode, name: Cue, t: number, i = 0) {
  const scale = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880];
  if (name === "on") [0, 3, 5].forEach((n, k) => tone(c, out, t + k * 0.09, scale[n], 0.11, 0.02, 0.9, (k - 1) * 0.5));
  if (name === "section") { sweep(c, out, t, 240, 2600, 0.16, 1.1, i % 2 ? -0.8 : 0.8); tone(c, out, t + 0.1, 73.4, 0.09, 0.35, 1.1); }
  if (name === "project") { tone(c, out, t, scale[i % scale.length], 0.075, 0.006, 0.38, ((i % 5) - 2) / 4); tone(c, out, t, scale[i % scale.length] * 2.01, 0.025, 0.004, 0.2); sweep(c, out, t, 900, 3200, 0.05, 0.28, 0.5); }
  if (name === "plate") for (let k = 0; k < 5; k++) tone(c, out, t + k * 0.034, 1500 + k * 310, 0.028, 0.003, 0.07, (k - 2) / 3, 1100 + k * 260, "triangle");
  if (name === "transform") { for (let k = 0; k < 14; k++) tone(c, out, t + k * 0.055, 500 + k * 150, 0.03, 0.004, 0.11, Math.sin(k) * 0.7, 420 + k * 120, "triangle"); sweep(c, out, t, 180, 5200, 0.2, 1.3, 0.6); tone(c, out, t, 55, 0.2, 0.5, 1.0, 0, 110); }
  if (name === "layer") { tone(c, out, t, 180 + i * 55, 0.14, 0.004, 0.18, (i - 2) / 4, 120 + i * 40); sweep(c, out, t, 1400, 2400 + i * 200, 0.05, 0.12, 0.2); }
  if (name === "chapter") { tone(c, out, t, scale[i % 5] / 2, 0.09, 0.03, 0.8, i % 2 ? 0.4 : -0.4); sweep(c, out, t, 500, 1800, 0.07, 0.6, 0.6); }
  if (name === "photo") tone(c, out, t, 880, 0.05, 0.003, 0.16, 0, 1320);
  if (name === "close") { [0, 3, 5, 7].forEach((n, k) => tone(c, out, t + k * 0.16, scale[n] / 2, 0.08, 0.5, 2.4, (k - 1.5) / 2)); sweep(c, out, t, 120, 1600, 0.12, 2.2, 0.4); }
}

/** The quiet atmosphere underneath: a slow open chord with moving air. Returns a function that fades it out. */
export function playBed(c: BaseAudioContext, out: AudioNode, t: number) {
  const g = c.createGain(), lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 620;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1, t + 3); lp.connect(g); g.connect(out);
  const stops: AudioScheduledSourceNode[] = [];
  [[73.42, 0.05], [110, 0.034], [146.83, 0.022], [220.6, 0.012], [277.2, 0.006]].forEach(([f, v], k) => {
    const o = c.createOscillator(), a = c.createGain(), l = c.createOscillator(), depth = c.createGain();
    o.frequency.value = f; a.gain.value = v; l.frequency.value = 0.05 + k * 0.023; depth.gain.value = v * 0.6;
    l.connect(depth); depth.connect(a.gain); o.connect(a); a.connect(lp); o.start(t); l.start(t); stops.push(o, l);
  });
  const s = c.createBufferSource(), bp = c.createBiquadFilter(), a = c.createGain(), l = c.createOscillator(), depth = c.createGain();
  s.buffer = noise(c); s.loop = true; bp.type = "bandpass"; bp.frequency.value = 520; bp.Q.value = 0.8; a.gain.value = 0.014;
  l.frequency.value = 0.07; depth.gain.value = 260; l.connect(depth); depth.connect(bp.frequency);
  s.connect(bp); bp.connect(a); a.connect(g); s.start(t); l.start(t); stops.push(s, l);
  return (at: number) => { g.gain.setTargetAtTime(0.0001, at, 0.25); stops.forEach((n) => n.stop(at + 1.5)); };
}
