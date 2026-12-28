// Original sound identity, synthesised: no samples, no downloads. Pure functions of (context, output, time),
// so the live site and the offline soundtrack for recordings are built from exactly the same code.
export type Cue = "on" | "section" | "project" | "plate" | "transform" | "layer" | "chapter" | "photo" | "close" | "scroll" | "robot" | "count" | "voice";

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

// Every sound is something from my work: the factory line, sensors reporting, data arriving, a twin answering, a city.
const lastVoice = new WeakMap<BaseAudioContext, GainNode>();
/** A short burst of filtered noise: a relay or a placement head touching down. */
function click(c: BaseAudioContext, out: AudioNode, t: number, peak = 0.16, f = 2600, pan = 0) {
  const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = noise(c); b.type = "bandpass"; b.frequency.value = f; b.Q.value = 5;
  s.connect(b); b.connect(env(c, out, t, peak, 0.002, 0.035, pan)); s.start(t, 0.3, 0.06);
}
/** A small electric motor moving from one speed to another. */
function servo(c: BaseAudioContext, out: AudioNode, t: number, from: number, to: number, dur: number, pan = 0, peak = 0.022) {
  const o = c.createOscillator(), f = c.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(from, t); o.frequency.linearRampToValueAtTime(to, t + dur);
  f.type = "lowpass"; f.frequency.value = 1400; o.connect(f); f.connect(env(c, out, t, peak, dur * 0.2, dur * 0.8, pan)); o.start(t); o.stop(t + dur + 0.05);
}
/** A device beep, like a tester or a sensor acknowledging. */
function beep(c: BaseAudioContext, out: AudioNode, t: number, f: number, peak = 0.05, dur = 0.09, pan = 0) {
  tone(c, out, t, f, peak, 0.004, dur, pan);
}

export function playCue(c: BaseAudioContext, out: AudioNode, name: Cue, t: number, i = 0) {
  if (name === "scroll") { click(c, out, t, 0.035, i % 2 ? 1300 : 1700, i % 2 ? 0.15 : -0.15); return; } // the line moving as you scroll; never cuts another sound
  // Only one moment is heard at a time: the previous one falls away as the next begins.
  const before = lastVoice.get(c), bus = c.createGain();
  if (before) { before.gain.setValueAtTime(1, t); before.gain.setTargetAtTime(0, t, 0.09); }
  lastVoice.set(c, bus); bus.connect(out);
  if (name === "on") { beep(c, bus, t, 880); beep(c, bus, t + 0.14, 1320, 0.05, 0.16); } // a device pairing
  if (name === "chapter") {
    const k = i % 5;
    if (k === 0) { servo(c, bus, t, 90, 240, 0.35, -0.4); click(c, bus, t + 0.36, 0.2, 1900, -0.2); servo(c, bus, t + 0.45, 240, 110, 0.3, 0.3); click(c, bus, t + 0.78, 0.2, 3200, 0.2); beep(c, bus, t + 1.0, 1760, 0.045, 0.12, 0.3); } // factory: place, place, inspection pass
    if (k === 1) { beep(c, bus, t, 1568, 0.05, 0.5, -0.5); [0, 0.07, 0.14, 0.24].forEach((d, n) => beep(c, bus, t + 0.45 + d, n % 2 ? 2093 : 1661, 0.028, 0.045, 0.4)); } // a sensor pings, its reading is sent
    if (k === 2) { for (let n = 0; n < 9; n++) click(c, bus, t + n * n * 0.006 + n * 0.045, 0.08, 2200 + n * 180, ((n % 3) - 1) * 0.6 * (1 - n / 9)); beep(c, bus, t + 0.95, 1047, 0.05, 0.25); } // many feeds into one platform
    if (k === 3) { beep(c, bus, t, 988, 0.06, 0.3, -0.7); beep(c, bus, t + 0.28, 988, 0.03, 0.45, 0.7); beep(c, bus, t + 0.55, 1482, 0.022, 0.5); } // the real place speaks, the twin answers
    if (k === 4) { for (let n = 0; n < 6; n++) beep(c, bus, t + n * 0.13, 2400, 0.018, 0.02, 0.5); sweep(c, bus, t + 0.2, 180, 700, 0.06, 1.5, -0.8); } // a crossing signal and a car passing
  }
  if (name === "robot") { // tied to the opening: the circle closes, the scan runs, the robot reports in
    if (i === 0) { servo(c, bus, t, 320, 110, 0.5, 0, 0.03); click(c, bus, t + 0.5, 0.18, 1500); }
    if (i === 1) { sweep(c, bus, t, 400, 3200, 0.07, 0.9, 0.5); for (let n = 0; n < 3; n++) { servo(c, bus, t + n * 0.24, 130 + n * 60, 300 + n * 60, 0.18, n - 1); click(c, bus, t + n * 0.24 + 0.19, 0.12, 2000 + n * 600); } }
    if (i === 2) { beep(c, bus, t, 880, 0.05, 0.1); beep(c, bus, t + 0.12, 1320, 0.05, 0.1); beep(c, bus, t + 0.24, 1760, 0.05, 0.25); }
  }
  if (name === "count") for (let n = 0; n < 12; n++) beep(c, bus, t + n * 0.07, 700 + n * 95, 0.022, 0.025, (n % 2 ? 0.3 : -0.3)); // figures counting up
  if (name === "voice") { beep(c, bus, t, 587, 0.04, 0.3, -0.25); beep(c, bus, t + 0.11, 880, 0.03, 0.4, 0.25); } // a message from someone
  if (name === "layer") { click(c, bus, t, 0.14, 1600 + i * 500, (i - 2) / 6); beep(c, bus, t + 0.05, 660 * 1.19 ** i, 0.035, 0.11, (i - 2) / 6); } // higher up the stack, higher the signal
  if (name === "project") click(c, bus, t, 0.09, 2400, ((i % 5) - 2) / 6);
  if (name === "plate") { servo(c, bus, t, 160, 320, 0.18, 0, 0.016); click(c, bus, t + 0.19, 0.08); }
  if (name === "transform") { [0, 0.32, 0.64].forEach((d, n) => { servo(c, bus, t + d, 110 + n * 50, 280 + n * 60, 0.25, n - 1); click(c, bus, t + d + 0.26, 0.14, 1800 + n * 600); }); beep(c, bus, t + 1.05, 1320, 0.04, 0.2); } // armour servos, then online
  if (name === "photo") { click(c, bus, t, 0.12, 3800); click(c, bus, t + 0.07, 0.08, 2400); } // a camera shutter
  if (name === "close") { beep(c, bus, t, 1320, 0.05, 0.12); beep(c, bus, t + 0.16, 988, 0.05, 0.3); } // signing off
}
