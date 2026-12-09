import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const std = (color: number | string, rough = 0.6, metal = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
export const glow = (color: number | string, intensity = 1.6) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(color), emissiveIntensity: intensity, roughness: 0.4 });
export const glass = (color = 0xbfd9f2, opacity = 0.22) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.04, metalness: 0, transparent: true, opacity, side: THREE.DoubleSide, envMapIntensity: 1.4, depthWrite: false });

export function shade<T extends THREE.Object3D>(o: T, cast = true, recv = true): T { o.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh) { m.castShadow = cast; m.receiveShadow = recv; } }); return o; }
export function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = 0, parent?: THREE.Object3D) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, Math.min(w, h, d) / 2 - 0.001)) : new THREE.BoxGeometry(w, h, d);
  const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; parent?.add(me); return me;
}
export function cyl(rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, parent?: THREE.Object3D, seg = 28) {
  const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; parent?.add(me); return me;
}
export function sphere(r: number, m: THREE.Material, x = 0, y = 0, z = 0, parent?: THREE.Object3D) {
  const me = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); me.position.set(x, y, z); me.castShadow = true; parent?.add(me); return me;
}

/** A canvas-drawn texture for physical displays and signs inside the scene. */
export function screen(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const redraw = () => { draw(g, w, h); tex.needsUpdate = true; }; redraw();
  return { tex, redraw };
}
export const emissiveScreen = (tex: THREE.Texture, k = 1) => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: new THREE.Color(k, k, k) });

/** Light packet that travels along a curve: data moving through the physical scene. */
export function packets(scene: THREE.Object3D, curve: THREE.Curve<THREE.Vector3>, n: number, color: number, size = 0.07) {
  const grp = new THREE.Group(); const ms: THREE.Mesh[] = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(size, 12, 10), new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true })); grp.add(m); ms.push(m); }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 }));
  grp.add(line); scene.add(grp);
  return { grp, update(t: number, on: number, speed = 0.28) { ms.forEach((m, i) => { const u = (t * speed + i / n) % 1; m.position.copy(curve.getPoint(u)); (m.material as THREE.MeshBasicMaterial).opacity = on * Math.sin(u * Math.PI); m.visible = on > 0.02; }); (line.material as THREE.LineBasicMaterial).opacity = 0.3 * on; line.visible = on > 0.02; } };
}

/** Delivery robot: twin drive wheels, casters, lidar puck, tray, face display. Forward is +x. */
export function makeRobot() {
  const g = new THREE.Group();
  const white = std(0xf3f5f8, 0.35, 0.05), dark = std(0x23262e, 0.5, 0.2), blue = glow(0x4aa3ff, 1.4);
  box(0.56, 0.16, 0.5, dark, 0, 0.17, 0, 0.06, g);
  const body = box(0.5, 0.72, 0.46, white, 0, 0.62, 0, 0.12, g);
  const wheels: THREE.Mesh[] = [];
  for (const z of [-0.27, 0.27]) { const w = cyl(0.13, 0.13, 0.08, std(0x16181d, 0.8), 0, 0.13, z, g); w.rotation.x = Math.PI / 2; wheels.push(w); cyl(0.06, 0.06, 0.09, std(0xaab2c2, 0.3, 0.7), 0, 0.13, z, g).rotation.x = Math.PI / 2; }
  sphere(0.045, dark, -0.22, 0.05, 0.14, g); sphere(0.045, dark, -0.22, 0.05, -0.14, g);
  const lidar = cyl(0.07, 0.08, 0.07, dark, 0.2, 0.3, 0, g); const ring = cyl(0.075, 0.075, 0.012, blue, 0.2, 0.34, 0, g); void lidar;
  const face = screen(256, 128, (c, w, h) => { c.fillStyle = "#0b1020"; c.fillRect(0, 0, w, h); c.fillStyle = "#6cc4ff"; c.beginPath(); c.arc(w * 0.34, h * 0.5, 17, 0, 7); c.arc(w * 0.66, h * 0.5, 17, 0, 7); c.fill(); });
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), emissiveScreen(face.tex, 1)); fm.position.set(0.2475, 0.78, 0); fm.rotation.y = Math.PI / 2; g.add(fm);
  cyl(0.27, 0.27, 0.025, std(0xdfe4ee, 0.4, 0.1), 0, 1.0, 0, g, 36);
  const item = new THREE.Group(); box(0.28, 0.14, 0.22, std(0xf5efe3, 0.8), 0, 1.095, 0, 0.02, item); box(0.29, 0.03, 0.23, std(0x2e63b8, 0.6), 0, 1.075, 0, 0.01, item); g.add(item);
  const ant = cyl(0.008, 0.008, 0.3, dark, -0.18, 1.18, 0.14, g); void ant;
  shade(g);
  return { group: g, wheels, item, ring, body };
}

/** Passenger car, forward is +x, about 4.5 m long. */
export function makeCar(paint: number, plate = "") {
  const g = new THREE.Group();
  const body = std(paint, 0.22, 0.55, { envMapIntensity: 1.3 }), trim = std(0x14161a, 0.5, 0.2), gl = new THREE.MeshPhysicalMaterial({ color: 0x1b2430, roughness: 0.06, metalness: 0.2, envMapIntensity: 1.6 });
  box(4.5, 0.62, 1.86, body, 0, 0.62, 0, 0.26, g);
  const cabin = box(2.45, 0.56, 1.64, body, -0.18, 1.14, 0, 0.24, g); void cabin;
  box(1.2, 0.46, 1.69, gl, 0.42, 1.14, 0, 0.18, g); box(0.95, 0.46, 1.69, gl, -0.88, 1.14, 0, 0.18, g);
  box(4.52, 0.12, 1.88, trim, 0, 0.36, 0, 0.05, g);
  const wheels: THREE.Mesh[] = [];
  for (const [x, z] of [[1.4, 0.88], [1.4, -0.88], [-1.4, 0.88], [-1.4, -0.88]]) {
    const t = cyl(0.36, 0.36, 0.26, std(0x101114, 0.9), x, 0.36, z, g, 32); t.rotation.x = Math.PI / 2; wheels.push(t);
    const r = cyl(0.23, 0.23, 0.275, std(0xcfd5df, 0.25, 0.9), x, 0.36, z, g, 24); r.rotation.x = Math.PI / 2;
  }
  for (const z of [-0.65, 0.65]) { box(0.06, 0.1, 0.4, glow(0xfff4d6, 2.4), 2.26, 0.74, z, 0.02, g); box(0.05, 0.1, 0.4, glow(0xff3b30, 1.2), -2.26, 0.78, z, 0.02, g); }
  if (plate) { const p = screen(256, 64, (c, w, h) => { c.fillStyle = "#f4f1e6"; c.fillRect(0, 0, w, h); c.fillStyle = "#101114"; c.font = "bold 40px 'Space Grotesk', Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(plate, w / 2, h / 2 + 2); c.strokeStyle = "#101114"; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); }); const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.125), new THREE.MeshBasicMaterial({ map: p.tex, toneMapped: false })); pm.position.set(2.265, 0.58, 0); pm.rotation.y = Math.PI / 2; g.add(pm); }
  shade(g);
  return { group: g, wheels };
}

/** Simple standing figure used for guests and residents. */
export function makePerson(shirt = 0x4b78b5, skin = 0xd9a77f) {
  const g = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.62, 6, 14), std(shirt, 0.8)); cap.position.y = 1.08; g.add(cap);
  sphere(0.13, std(skin, 0.7), 0, 1.66, 0, g);
  for (const z of [-0.07, 0.07]) box(0.11, 0.78, 0.13, std(0x2b3040, 0.8), 0, 0.39, z, 0.04, g);
  shade(g); return g;
}

// ---- open-licence glTF models (see public/models and the asset register) ----
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
const cache = new Map<string, Promise<THREE.Group>>();
const base = () => (typeof document !== "undefined" ? (document.querySelector("base")?.getAttribute("href") ?? "/") : "/");
export function loadGlbRaw(url: string) {
  if (!cache.has(url)) cache.set(url, new Promise((res, rej) => { const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); l.load(base() + url.replace(/^\//, ""), (g) => res(g.scene), undefined, rej); }));
  return cache.get(url)!;
}
/** Placeholder group that fills with the model (scaled so its longest horizontal side equals `len`, base on y=0). */
export function glbProp(url: string, len: number, opts: { tint?: number; tintNames?: RegExp; hide?: RegExp; bounds?: [number,number,number,number,number,number]; plain?: boolean; yaw?: number; onLoad?: (g: THREE.Group) => void } = {}) {
  const holder = new THREE.Group();
  loadGlbRaw(url).then((src) => {
    const m = src.clone(true);
    m.traverse((o) => { const me = o as THREE.Mesh; if (me.isMesh && opts.hide?.test((me.material as THREE.Material).name)) me.visible = false; });
    const vbox = (o: THREE.Object3D) => { const b = new THREE.Box3(); o.updateMatrixWorld(true); o.traverse((x) => { const me = x as THREE.Mesh; if (me.isMesh && me.visible) b.expandByObject(me); }); return b; };
    const B = opts.bounds ? new THREE.Box3(new THREE.Vector3(opts.bounds[0], opts.bounds[1], opts.bounds[2]), new THREE.Vector3(opts.bounds[3], opts.bounds[4], opts.bounds[5])) : vbox(m);
    const sz = B.getSize(new THREE.Vector3()); const s = len / Math.max(sz.x, sz.z); m.scale.setScalar(s);
    const c = B.getCenter(new THREE.Vector3());
    m.position.set(-c.x * s, -B.min.y * s, -c.z * s);
    const wrap = new THREE.Group(); wrap.add(m); if (opts.yaw) wrap.rotation.y = opts.yaw;
    m.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh || !me.visible) return; me.castShadow = true; me.receiveShadow = true;
      if (opts.plain) { const pm = (me.material as THREE.MeshStandardMaterial).clone(); pm.map = null; me.material = pm; }
      if (opts.tint !== undefined && (!opts.tintNames || opts.tintNames.test((me.material as THREE.Material).name))) { const mt = (me.material as THREE.MeshPhysicalMaterial).clone(); mt.map = null; mt.color.setHex(opts.tint); mt.metalness = 0.55; mt.roughness = 0.28; mt.clearcoat = 1; mt.clearcoatRoughness = 0.08; me.material = mt; } });
    holder.add(wrap); opts.onLoad?.(holder);
  }).catch((e) => console.error("glb", url, e));
  return holder;
}
