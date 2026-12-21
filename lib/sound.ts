// Tiny synthesised "paper and card on a desk" sound set. No samples, no network.
// Silent until enable() is called from a user gesture. All calls are safe no-ops otherwise.
let ctx: AudioContext | null = null;
let bus: GainNode | null = null;
let muteG: GainNode | null = null;
let noise: AudioBuffer | null = null;
let muted = false;
let lastTick = 0;

export function soundMuted() { return muted; }
export function setMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem("sound-muted", m ? "1" : "0"); } catch { /* storage unavailable */ }
  if (ctx && muteG) muteG.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.015);
}
export function readMuted() {
  try { muted = localStorage.getItem("sound-muted") === "1"; } catch { /* default on */ }
  return muted;
}

export function enable() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      ctx = new AC({ latencyHint: "interactive" });
      const n = Math.floor(ctx.sampleRate * 2);
      noise = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = noise.getChannelData(c); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
      bus = ctx.createGain();
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 28;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 9500;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 6;
      muteG = ctx.createGain(); muteG.gain.value = muted ? 0 : 1;
      const master = ctx.createGain(); master.gain.value = 0.3;
      bus.connect(hp); hp.connect(lp); lp.connect(comp); comp.connect(muteG); muteG.connect(master); master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return true;
  } catch { ctx = null; return false; }
}

function burst(when: number, type: BiquadFilterType, f: number, q: number, peak: number, att: number, tau: number, pan = 0) {
  if (!ctx || !bus || !noise) return;
  const src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain(), pn = ctx.createStereoPanner();
  src.buffer = noise; flt.type = type; flt.frequency.value = f; flt.Q.value = q; pn.pan.value = pan;
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(peak, when + att);
  g.gain.setTargetAtTime(0, when + att, tau);
  src.connect(flt); flt.connect(g); g.connect(pn); pn.connect(bus);
  src.onended = () => pn.disconnect();
  src.start(when, Math.random() * 1.8, att + tau * 9);
}
function thump(when: number, f0: number, f1: number, peak: number, tau: number) {
  if (!ctx || !bus) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(f0, when); o.frequency.exponentialRampToValueAtTime(f1, when + tau * 2.5);
  g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(peak, when + 0.004); g.gain.setTargetAtTime(0, when + 0.004, tau);
  o.connect(g); g.connect(bus); o.onended = () => g.disconnect();
  o.start(when); o.stop(when + 0.004 + tau * 9);
}

/** One layer of card lifting or landing. Higher layers sound a little higher. */
export function tick(i: number, up = true) {
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  if (now - lastTick < 0.045) return;
  lastTick = now;
  const t = now + 0.005, f = 1400 * Math.pow(1.115, i) * (0.995 + 0.01 * Math.random());
  const pk = (up ? 1 : 0.72) * (0.92 + 0.16 * Math.random()), pan = (i / 4 - 0.5) * 0.5;
  burst(t, "bandpass", f, 2.2, pk * 2.3, 0.001, up ? 0.0042 : 0.0034, pan);
  burst(t, "bandpass", f * 0.36, 2.5, pk * 0.25, 0.0015, 0.006, pan);
}
/** The whole stack riffling apart or together. */
export function riffle(count: number, up: boolean) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + 0.005;
  for (let i = 0; i < count; i++) {
    const k = up ? i : count - 1 - i;
    window.setTimeout(() => tick(k, up), i * 60);
  }
  const f = 1500 + (up ? 900 : 0);
  burst(t, "bandpass", f, 0.8, 0.22, 0.02, 0.09, 0);
}
/** The stack lands flat: a soft low thup and two tiny after taps. */
export function settle() {
  if (!ctx || muted) return;
  const t = ctx.currentTime + 0.005, k = 1.75;
  burst(t, "lowpass", 420, 0.7, k, 0.003, 0.028, 0);
  thump(t, 150, 80, k * 0.27, 0.034);
  burst(t + 0.082, "lowpass", 380, 0.7, k * 0.15, 0.002, 0.014, -0.15);
  burst(t + 0.142, "lowpass", 440, 0.7, k * 0.1, 0.002, 0.01, 0.15);
}
/** A faint paper touch for hover. */
export function hover() {
  if (!ctx || muted) return;
  burst(ctx.currentTime + 0.005, "bandpass", 2100 * (0.85 + 0.3 * Math.random()), 0.8, 0.07, 0.004, 0.011, (Math.random() - 0.5) * 0.5);
}
