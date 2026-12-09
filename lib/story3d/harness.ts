import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Cam = { pos: [number, number, number]; look: [number, number, number]; fov?: number; follow?: boolean };
export type Live = { onStep(step: number): void; update(t: number, dt: number): void; focus?(): [number, number, number] };
export type Rig = { THREE: typeof THREE; scene: THREE.Scene; camera: THREE.PerspectiveCamera; renderer: THREE.WebGLRenderer; sun: THREE.DirectionalLight; mobile: boolean };
export type SceneDef = { cams: Cam[]; sky?: [string, string]; build(rig: Rig): Live };
export type Handle = { setStep(s: number): void; resize(w: number, h: number): void; setActive(on: boolean): void; dispose(): void };

export const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt));

export function webglOk() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

export function mount(canvas: HTMLCanvasElement, def: SceneDef, reduced: boolean): Handle {
  const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04); scene.environment = env.texture; scene.environmentIntensity = 0.5; pm.dispose();
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 400);
  const sun = new THREE.DirectionalLight(0xfff1de, 2.7);
  sun.castShadow = true; sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  sun.shadow.camera.left = -22; sun.shadow.camera.right = 22; sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22; sun.shadow.camera.near = 1; sun.shadow.camera.far = 90; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  sun.position.set(14, 24, 12); scene.add(sun, new THREE.HemisphereLight(0xdfe9ff, 0xb9a98f, 0.3));
  const rig: Rig = { THREE, scene, camera, renderer, sun, mobile };
  const live = def.build(rig);

  let step = 0, active = false, raf = 0, last = 0, t = 0, w = 1, h = 1;
  const cp = new THREE.Vector3(...def.cams[0].pos), cl = new THREE.Vector3(...def.cams[0].look); let cf = def.cams[0].fov ?? 30;
  const tp = cp.clone(), tl = cl.clone(); let tf = cf;
  let dr = 0; const apply = () => { camera.position.copy(cp); if (dr) { const d = cp.distanceTo(cl) * 0.012; camera.position.x += Math.sin(dr * 0.33) * d; camera.position.y += Math.sin(dr * 0.21 + 1) * d * 0.5; camera.position.z += Math.cos(dr * 0.27) * d; } camera.lookAt(cl); camera.fov = cf; camera.updateProjectionMatrix(); };
  apply(); live.onStep(0);

  const frame = (now: number) => {
    raf = 0; if (!active) return;
    const dt = Math.max(0.001, Math.min(0.05, (now - last) / 1000 || 0.016)); last = now; t += dt;
    const cc = def.cams[Math.min(step, def.cams.length - 1)]; const fo = cc.follow ? live.focus?.() : undefined; if (fo) { tl.set(fo[0], fo[1], fo[2]); tp.set(fo[0] + cc.pos[0] - cc.look[0], fo[1] + cc.pos[1] - cc.look[1], fo[2] + cc.pos[2] - cc.look[2]); }
    const k = 1.35;
    cp.x = damp(cp.x, tp.x, k, dt); cp.y = damp(cp.y, tp.y, k, dt); cp.z = damp(cp.z, tp.z, k, dt);
    cl.x = damp(cl.x, tl.x, k, dt); cl.y = damp(cl.y, tl.y, k, dt); cl.z = damp(cl.z, tl.z, k, dt); cf = damp(cf, tf, k, dt);
    dr = t; apply(); live.update(t, dt); renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const once = () => { live.update(t += 0.016, 0.016); apply(); renderer.render(scene, camera); };
  const kick = () => { if (reduced) { once(); return; } if (active && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  return {
    setStep(s) { step = s; const c = def.cams[Math.min(s, def.cams.length - 1)]; tp.set(...c.pos); tl.set(...c.look); tf = c.fov ?? 30; live.onStep(s); if (reduced) { cp.copy(tp); cl.copy(tl); cf = tf; for (let i = 0; i < 90; i++) live.update(t += 0.05, 0.05); once(); } },
    resize(W, H) { w = W; h = H; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); if (reduced || !active) once(); },
    setActive(on) { active = on; if (on) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mt = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => { Object.values(x).forEach((v) => { if (v && (v as THREE.Texture).isTexture) (v as THREE.Texture).dispose(); }); x.dispose(); }); });
      env.dispose(); renderer.dispose();
      void step; void w; void h;
    },
  };
}
