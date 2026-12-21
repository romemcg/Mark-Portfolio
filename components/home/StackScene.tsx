"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Props = { on: number; open: number; reduced: boolean; onPick: (i: number) => void; onHover: (i: number) => void; onTouch: () => void };
type M = THREE.MeshStandardMaterial | THREE.MeshBasicMaterial | THREE.LineBasicMaterial;
type E = { m: M; base: number; layer: number; k: number };

const W = 4.8, D = 3.8, H = 0.14;
const BLUE = 0x2f6fe0, SIG = 0x4c8dff;

// Five layers of one building's data story, drawn as realistic equipment rather than icons:
// plant room, gateway mast, server hall, glass-facade twin, control room. Built from primitives and canvas textures.
export default function StackScene({ on, open, reduced, onPick, onHover, onTouch }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const st = useRef({ on, open, reduced, onPick, onHover, onTouch });
  st.current = { on, open, reduced, onPick, onHover, onTouch };

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
    catch { el.textContent = "The 3D view needs WebGL."; return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environment = envTex; scene.environmentIntensity = 0.75;
    scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x8396b8, 0.55));
    const sun = new THREE.DirectionalLight(0xfff6ea, 2.1);
    sun.position.set(5, 11, 6); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 12, bottom: -12, near: 1, far: 40 });
    scene.add(sun);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 140);

    const mats: E[] = [];
    const geos: THREE.BufferGeometry[] = [];
    const texs: THREE.Texture[] = [];
    const anim: ((t: number) => void)[] = [];
    const reg = <T extends M>(layer: number, m: T, base = 1): T => { m.transparent = base < 1 || m.transparent; const e: E = { m, base, layer, k: 1 }; m.userData.e = e; mats.push(e); return m; };
    const std = (layer: number, color: number, o: { base?: number; glow?: number; ec?: number; metal?: number; rough?: number; map?: THREE.Texture; emap?: THREE.Texture } = {}) =>
      reg(layer, new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.5, metalness: o.metal ?? 0.1, emissive: o.ec ?? 0x000000, emissiveIntensity: o.glow ?? 0, map: o.map, emissiveMap: o.emap }), o.base ?? 1);
    const G = <T extends THREE.BufferGeometry>(g: T): T => { geos.push(g); return g; };
    const shade = (o: THREE.Mesh, cast = true) => { o.castShadow = cast; o.receiveShadow = true; return o; };
    const box = (g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, r = 0.012) => {
      const o = shade(new THREE.Mesh(G(r > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d)), m)); o.position.set(x, y + h / 2, z); g.add(o); return o;
    };
    const cyl = (g: THREE.Object3D, rt: number, rb: number, h: number, x: number, y: number, z: number, m: THREE.Material, seg = 32) => {
      const o = shade(new THREE.Mesh(G(new THREE.CylinderGeometry(rt, rb, h, seg)), m)); o.position.set(x, y + h / 2, z); g.add(o); return o;
    };
    const pipe = (g: THREE.Object3D, pts: THREE.Vector3[], r: number, m: THREE.Material) => {
      const o = shade(new THREE.Mesh(G(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.02), pts.length * 12, r, 10, false)), m)); g.add(o); return o;
    };
    const edges = (g: THREE.Object3D, geo: THREE.BufferGeometry, layer: number, color = SIG, base = 0.9, at?: THREE.Vector3) => {
      const l = new THREE.LineSegments(G(new THREE.EdgesGeometry(geo)), reg(layer, new THREE.LineBasicMaterial({ color }), base));
      if (at) l.position.copy(at); g.add(l); return l;
    };
    const line = (g: THREE.Object3D, pts: THREE.Vector3[], layer: number, color: number, base = 0.7) => {
      const l = new THREE.Line(G(new THREE.BufferGeometry().setFromPoints(pts)), reg(layer, new THREE.LineBasicMaterial({ color }), base)); g.add(l); return l;
    };
    const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d")!; draw(c);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texs.push(t); return t;
    };
    const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

    // textures
    const floorTex = canvasTex(512, 512, (c) => { c.fillStyle = "#e9eef6"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "rgba(120,140,170,.35)"; c.lineWidth = 2; for (let i = 0; i <= 512; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } });
    const slabTex = canvasTex(512, 512, (c) => { c.fillStyle = "#dfe9fa"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "rgba(60,110,220,.22)"; c.lineWidth = 1.5; for (let i = 0; i <= 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } });
    const facadeTex = (cols: number, rows: number, lit: number) => canvasTex(cols * 24, rows * 24, (c) => {
      const g = c.createLinearGradient(0, 0, 0, rows * 24); g.addColorStop(0, "#27456f"); g.addColorStop(1, "#16294a"); c.fillStyle = g; c.fillRect(0, 0, cols * 24, rows * 24);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const l = rnd() < lit; c.fillStyle = l ? (rnd() < 0.7 ? "#ffe6b0" : "#bfe0ff") : "#0e1c36"; c.globalAlpha = l ? 0.95 : 0.9; c.fillRect(x * 24 + 3, y * 24 + 4, 18, 16); }
      c.globalAlpha = 1; c.strokeStyle = "rgba(170,200,240,.35)"; c.lineWidth = 2; for (let y = 0; y <= rows; y++) { c.beginPath(); c.moveTo(0, y * 24); c.lineTo(cols * 24, y * 24); c.stroke(); }
    });
    const rackTex = canvasTex(256, 768, (c) => {
      c.fillStyle = "#121a2b"; c.fillRect(0, 0, 256, 768);
      for (let u = 0; u < 20; u++) { const y = 10 + u * 36; c.fillStyle = "#1c2740"; c.fillRect(10, y, 236, 30); c.fillStyle = "#0b1120"; for (let v = 0; v < 14; v++) c.fillRect(20 + v * 9, y + 6, 5, 18);
        for (let l = 0; l < 3; l++) { c.fillStyle = rnd() < 0.5 ? "#33e08a" : rnd() < 0.5 ? "#4c8dff" : "#ffb23d"; c.fillRect(190 + l * 14, y + 11, 7, 7); } }
    });
    const screens = [0, 1, 2].map((kind) => canvasTex(640, 400, (c) => {
      c.fillStyle = "#0a1226"; c.fillRect(0, 0, 640, 400); c.strokeStyle = "rgba(120,160,230,.25)"; c.lineWidth = 1;
      for (let i = 0; i < 640; i += 40) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 400); c.stroke(); } for (let i = 0; i < 400; i += 40) { c.beginPath(); c.moveTo(0, i); c.lineTo(640, i); c.stroke(); }
      if (kind === 0) {
        c.strokeStyle = "#4c8dff"; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 600; x += 20) { const y = 250 - x * 0.12 - 40 * Math.sin(x / 70) - rnd() * 18; if (x) c.lineTo(20 + x, y); else c.moveTo(20, y); } c.stroke();
        for (let k = 0; k < 3; k++) { c.fillStyle = "#16233f"; c.fillRect(20 + k * 205, 290, 190, 90); c.fillStyle = k === 2 ? "#ffb23d" : "#33e08a"; c.fillRect(32 + k * 205, 304, 60, 10); c.fillStyle = "#cfe0ff"; c.font = "bold 40px sans-serif"; c.fillText(["98%", "1.2s", "3"][k], 32 + k * 205, 360); }
      } else if (kind === 1) {
        for (let k = 0; k < 12; k++) { const h = 60 + rnd() * 220; c.fillStyle = k > 8 ? "#ffb23d" : "#3f7ae8"; c.fillRect(30 + k * 49, 360 - h, 34, h); }
      } else {
        c.fillStyle = "#16233f"; for (let k = 0; k < 14; k++) c.fillRect(30 + rnd() * 520, 30 + rnd() * 300, 40 + rnd() * 70, 30 + rnd() * 60);
        for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? "#ff5d5d" : "#33e08a"; c.beginPath(); c.arc(60 + rnd() * 520, 50 + rnd() * 300, 10, 0, 7); c.fill(); }
      }
    }));
    const screenMat = (k: number) => std(4, 0xffffff, { map: screens[k], emap: screens[k], ec: 0xffffff, glow: 0.9, rough: 0.25 });

    const groups: THREE.Group[] = [], content: THREE.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group(), c = new THREE.Group();
      g.add(c); scene.add(g); groups.push(g); content.push(c);
      const slab = new THREE.Mesh(G(new RoundedBoxGeometry(W, H, D, 2, 0.04)), std(i, 0xffffff, { base: 0.62, rough: 0.2, metal: 0.05, map: slabTex, ec: BLUE, glow: 0 }));
      slab.position.y = -H / 2; slab.receiveShadow = true; g.add(slab);
      edges(g, new THREE.BoxGeometry(W, H, D), i, SIG, 0.95, new THREE.Vector3(0, -H / 2, 0));
    }

    // ---- L1 physical assets: a plant room with chiller, pump set, panels, tanks, sensors and cameras
    {
      const c = content[0], white = std(0, 0xf3f6fb, { rough: 0.55 }), steel = std(0, 0xaeb8c6, { metal: 0.85, rough: 0.28 }), graphite = std(0, 0x2b3445, { metal: 0.5, rough: 0.4 }), blue = std(0, 0x2457c5, { metal: 0.4, rough: 0.35 });
      const wallH = 0.62, t = 0.06;
      box(c, 3.3, 0.02, 2.7, -0.55, 0, 0, std(0, 0xffffff, { map: floorTex, rough: 0.6 }), 0);
      box(c, 3.3, wallH, t, -0.55, 0, -1.35, white); box(c, 3.3, wallH, t, -0.55, 0, 1.35, white);
      box(c, t, wallH, 2.7, -2.2, 0, 0, white); box(c, t, wallH, 0.9, 1.1, 0, -0.9, white); box(c, t, wallH, 0.9, 1.1, 0, 0.9, white);
      box(c, t, wallH, 1.2, -0.9, 0, -0.75, white);
      box(c, 1.25, 0.42, 0.5, -1.35, 0.02, -0.85, graphite);
      for (let k = 0; k < 3; k++) { const fx = -1.75 + k * 0.4; cyl(c, 0.16, 0.16, 0.02, fx, 0.44, -0.85, std(0, 0x0e1420, { rough: 0.6 }), 32); const bl = cyl(c, 0.14, 0.14, 0.012, fx, 0.455, -0.85, steel, 6); anim.push((t0) => { bl.rotation.y = t0 * (4 + k); }); }
      for (let k = 0; k < 7; k++) box(c, 0.012, 0.36, 0.01, -1.9 + k * 0.1, 0.05, -0.595, std(0, 0x586379, { metal: 0.6 }), 0);
      box(c, 1.0, 0.06, 0.38, -0.2, 0.02, 0.85, graphite);
      const mot = cyl(c, 0.13, 0.13, 0.42, -0.45, 0.22, 0.85, blue, 28); mot.rotation.z = Math.PI / 2;
      for (let k = 0; k < 7; k++) { const f = cyl(c, 0.145, 0.145, 0.012, -0.6 + k * 0.05, 0.22, 0.85, blue, 28); f.rotation.z = Math.PI / 2; }
      const vol = cyl(c, 0.19, 0.19, 0.16, -0.12, 0.22, 0.85, steel, 28); vol.rotation.z = Math.PI / 2;
      pipe(c, [new THREE.Vector3(-0.12, 0.22, 0.85), new THREE.Vector3(0.1, 0.22, 0.85), new THREE.Vector3(0.35, 0.22, 0.85)], 0.055, steel);
      pipe(c, [new THREE.Vector3(-0.12, 0.4, 0.85), new THREE.Vector3(-0.12, 0.65, 0.85), new THREE.Vector3(0.6, 0.65, 0.85), new THREE.Vector3(1.4, 0.65, 0.6)], 0.045, steel);
      for (const px of [0.1, 0.35]) cyl(c, 0.075, 0.075, 0.02, px, 0.12, 0.85, steel, 18);
      for (let k = 0; k < 3; k++) { box(c, 0.34, 0.7, 0.18, 0.2 + k * 0.38, 0.02, -1.2, std(0, 0xdfe5ee, { rough: 0.45 })); box(c, 0.28, 0.55, 0.01, 0.2 + k * 0.38, 0.1, -1.1, std(0, 0xc7cfdc), 0); box(c, 0.03, 0.03, 0.012, 0.3 + k * 0.38, 0.52, -1.095, std(0, 0x33e08a, { ec: 0x33e08a, glow: 1.2 }), 0); }
      for (const [x, z, r, h] of [[1.75, 0.55, 0.4, 0.95], [1.75, -0.5, 0.3, 0.7]] as const) {
        cyl(c, r, r, h, x, 0.02, z, std(0, 0xd6dde8, { metal: 0.9, rough: 0.22 }), 40);
        for (const by of [0.2, h * 0.55, h - 0.1]) cyl(c, r + 0.008, r + 0.008, 0.02, x, by, z, steel, 40);
        cyl(c, r * 0.98, r * 0.98, 0.03, x, h + 0.02, z, graphite, 40);
      }
      const sens: [number, number, number][] = [[-2.15, 0.35, 0.4], [-2.15, 0.35, -0.3], [-0.9, 0.45, 0.3]];
      sens.forEach(([x, y, z], k) => { box(c, 0.05, 0.1, 0.08, x, y, z, white); const led = box(c, 0.012, 0.012, 0.012, x + 0.03, y + 0.06, z, std(0, SIG, { ec: SIG, glow: 2 }), 0); anim.push((t0) => { (led.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8 + 1.2 * Math.abs(Math.sin(t0 * 2 + k)); }); });
      [[0.6, 0.62, 1.3], [-2.1, 0.62, -1.28]].forEach(([x, y, z]) => { box(c, 0.08, 0.06, 0.08, x, y, z, graphite); const d = new THREE.Mesh(G(new THREE.SphereGeometry(0.06, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)), std(0, 0x182033, { rough: 0.15, metal: 0.4 })); d.rotation.x = Math.PI; d.position.set(x, y, z); c.add(d); });
    }

    // ---- L2 connectivity: lattice gateway mast with sector panels and dishes, a cabin, and field nodes on poles
    {
      const c = content[1], steel = std(1, 0xc3ccd9, { metal: 0.85, rough: 0.3 }), white = std(1, 0xf4f6fa, { rough: 0.4 }), dark = std(1, 0x232c3d, { metal: 0.4 });
      const legs = [[0.16, 0.16], [-0.16, 0.16], [0, -0.2]] as const, topH = 1.75;
      legs.forEach(([x, z]) => cyl(c, 0.014, 0.014, topH, x * 0.7, 0.02, z * 0.7, steel, 10));
      for (let y = 0.1; y < topH; y += 0.22) { const s = 1 - (y / topH) * 0.35; legs.forEach(([x, z], k) => { const [nx, nz] = legs[(k + 1) % 3]; line(c, [new THREE.Vector3(x * 0.7 * s, y, z * 0.7 * s), new THREE.Vector3(nx * 0.7 * s, y + 0.11, nz * 0.7 * s)], 1, 0x9aa7bb, 0.9); }); }
      box(c, 0.4, 0.04, 0.4, 0, 0.0, 0, dark);
      for (let k = 0; k < 3; k++) { const a = (k * Math.PI * 2) / 3 + 0.4, p = box(c, 0.1, 0.46, 0.035, Math.sin(a) * 0.17, topH - 0.5, Math.cos(a) * 0.17, white); p.rotation.y = a; }
      for (const [a, h] of [[1.2, 1.25], [3.6, 1.0]] as const) { const d = new THREE.Mesh(G(new THREE.SphereGeometry(0.17, 28, 14, 0, Math.PI * 2, 0, 0.9)), white); d.rotation.x = -Math.PI / 2 + 0.1; d.rotation.z = -a; d.position.set(Math.sin(a) * 0.2, h, Math.cos(a) * 0.2); d.castShadow = true; c.add(d); }
      box(c, 0.62, 0.38, 0.4, -0.7, 0.0, 0.62, white); box(c, 0.16, 0.26, 0.012, -0.7, 0.06, 0.825, dark, 0);
      const beam = new THREE.Vector3(0, topH - 0.2, 0), kinds = [SIG, 0x2fc4b2];
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05 + 0.5, rad = 1.35 + (k % 3) * 0.3, x = Math.sin(a) * rad * 1.15, z = Math.cos(a) * rad * 0.9, col = kinds[k % 2];
        cyl(c, 0.014, 0.014, 0.42, x, 0.02, z, steel, 8); box(c, 0.14, 0.12, 0.08, x, 0.4, z, white);
        const pan = box(c, 0.2, 0.012, 0.14, x, 0.56, z, std(1, 0x14213c, { metal: 0.6, rough: 0.2 }), 0); pan.rotation.x = -0.5;
        box(c, 0.014, 0.014, 0.014, x, 0.47, z + 0.045, std(1, col, { ec: col, glow: 2.2 }), 0);
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 0.48, z), new THREE.Vector3(x * 0.5, 1.5 + (k % 2) * 0.3, z * 0.5), beam);
        line(c, curve.getPoints(32), 1, col, 0.5);
        const pk = new THREE.Mesh(G(new THREE.SphereGeometry(0.022, 10, 8)), reg(1, new THREE.MeshBasicMaterial({ color: col }), 1)); c.add(pk);
        anim.push((t0) => pk.position.copy(curve.getPoint((t0 * 0.3 + k * 0.19) % 1)));
      }
      for (let k = 0; k < 3; k++) { const m = reg(1, new THREE.MeshBasicMaterial({ color: SIG, side: THREE.DoubleSide }), 0.35), r = new THREE.Mesh(G(new THREE.RingGeometry(0.97, 1.0, 96)), m); r.rotation.x = -Math.PI / 2; r.position.y = 0.03; c.add(r); const e = m.userData.e as E; anim.push((t0) => { const p = (t0 * 0.25 + k / 3) % 1; r.scale.setScalar(0.4 + p * 2.3); e.k = (1 - p) * 0.8; }); }
    }

    // ---- L3 platform: a server hall with racks, overhead cable tray, and cooling unit
    {
      const c = content[2], graphite = std(2, 0x1a2234, { metal: 0.6, rough: 0.35 }), front = std(2, 0xffffff, { map: rackTex, rough: 0.5, metal: 0.3 }), tray = std(2, 0x98a4b8, { metal: 0.8, rough: 0.35 });
      box(c, 4.0, 0.02, 2.5, 0, 0, 0, std(2, 0xdfe5ef, { map: floorTex, rough: 0.55 }), 0);
      const racks = [-1.5, -0.8, -0.1, 0.6];
      racks.forEach((x, k) => {
        box(c, 0.6, 1.4, 0.62, x, 0.02, -0.55, graphite);
        const f = new THREE.Mesh(G(new THREE.PlaneGeometry(0.54, 1.3)), front); f.position.set(x, 0.72, -0.235); c.add(f);
        box(c, 0.62, 0.03, 0.64, x, 1.42, -0.55, graphite, 0);
        const led = box(c, 0.025, 0.025, 0.012, x + 0.22, 1.36, -0.23, std(2, 0x33e08a, { ec: 0x33e08a, glow: 2 }), 0); anim.push((t0) => { (led.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8 + 1.4 * Math.abs(Math.sin(t0 * 2.4 + k)); });
      });
      [-1.1, -0.4, 0.3].forEach((x) => { box(c, 0.6, 1.4, 0.62, x, 0.02, 0.75, graphite); const f = new THREE.Mesh(G(new THREE.PlaneGeometry(0.54, 1.3)), front); f.rotation.y = Math.PI; f.position.set(x, 0.72, 0.435); c.add(f); box(c, 0.62, 0.03, 0.64, x, 1.42, 0.75, graphite, 0); });
      box(c, 2.9, 0.04, 0.3, -0.5, 1.62, 0.1, tray, 0); box(c, 2.9, 0.1, 0.012, -0.5, 1.62, -0.05, tray, 0); box(c, 2.9, 0.1, 0.012, -0.5, 1.62, 0.25, tray, 0);
      racks.forEach((x, k) => pipe(c, [new THREE.Vector3(x, 1.44, -0.55), new THREE.Vector3(x, 1.7, -0.4), new THREE.Vector3(x + 0.1, 1.68, 0.05)], 0.02, std(2, k % 2 ? 0x2457c5 : 0x1a2234, { rough: 0.5 })));
      const bus = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.4, 1.67, 0.1), new THREE.Vector3(0.6, 1.67, 0.1), new THREE.Vector3(1.6, 1.4, 0.4)]);
      const pk = new THREE.Mesh(G(new THREE.SphereGeometry(0.03, 10, 8)), reg(2, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1)); c.add(pk);
      anim.push((t0) => pk.position.copy(bus.getPoint((t0 * 0.25) % 1)));
      pipe(c, bus.getPoints(30), 0.025, std(2, SIG, { ec: SIG, glow: 0.8 }));
      box(c, 0.7, 1.0, 0.5, 1.6, 0.02, -0.4, std(2, 0xe9edf4, { rough: 0.5 })); for (let k = 0; k < 8; k++) box(c, 0.5, 0.012, 0.01, 1.6, 0.2 + k * 0.1, -0.145, std(2, 0x7f8aa0), 0);
      box(c, 0.4, 0.8, 0.45, 1.6, 0.02, 0.5, graphite);
    }

    // ---- L4 digital twin: the building as glass towers with lit windows, a ground plan, outlines and live data tags
    {
      const c = content[3];
      const ground = canvasTex(512, 512, (cc) => { cc.fillStyle = "#16233f"; cc.fillRect(0, 0, 512, 512); cc.strokeStyle = "#2e4777"; cc.lineWidth = 4; for (let i = 0; i < 6; i++) { cc.beginPath(); cc.moveTo(0, 80 + i * 70); cc.lineTo(512, 80 + i * 70); cc.moveTo(80 + i * 70, 0); cc.lineTo(80 + i * 70, 512); cc.stroke(); } });
      box(c, 4.2, 0.05, 3.2, 0, 0, 0, std(3, 0xffffff, { map: ground, rough: 0.7 }), 0);
      const towers: [number, number, number, number, number][] = [[-1.1, -0.4, 1.0, 1.9, 1.0], [0.3, 0.55, 1.0, 1.35, 1.15], [1.4, -0.6, 0.8, 1.0, 0.8], [-1.3, 0.9, 0.7, 0.7, 0.6]];
      towers.forEach(([x, z, w, h, d]) => {
        const face = std(3, 0xffffff, { map: facadeTex(Math.round(w * 9), Math.round(h * 9), 0.55), rough: 0.12, metal: 0.6, ec: 0xffffff, glow: 0.12 });
        box(c, w, h, d, x, 0.05, z, face, 0.015); box(c, w + 0.04, 0.03, d + 0.04, x, 0.05 + h, z, std(3, 0xaab6c8, { metal: 0.8, rough: 0.3 }), 0);
        edges(c, new THREE.BoxGeometry(w, h, d), 3, SIG, 0.9, new THREE.Vector3(x, 0.05 + h / 2, z));
        box(c, 0.2, 0.12, 0.2, x, 0.08 + h, z, std(3, 0x667389, { metal: 0.5 }), 0);
      });
      const nodes = [new THREE.Vector3(-1.1, 2.55, -0.4), new THREE.Vector3(0.3, 2.05, 0.55), new THREE.Vector3(1.4, 1.75, -0.6), new THREE.Vector3(-0.4, 2.7, 0.3), new THREE.Vector3(0.9, 2.5, -0.1)];
      nodes.forEach((p) => { const s = new THREE.Mesh(G(new THREE.SphereGeometry(0.035, 12, 10)), reg(3, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1)); s.position.copy(p); c.add(s); });
      [[0, 3], [3, 4], [4, 2], [1, 4], [0, 1]].forEach(([a, b]) => line(c, [nodes[a], nodes[b]], 3, SIG, 0.6));
      [[0, -1.1, 1.97, -0.4], [1, 0.3, 1.45, 0.55], [2, 1.4, 1.1, -0.6]].forEach(([n, x, y, z]) => line(c, [nodes[n], new THREE.Vector3(x, y, z)], 3, SIG, 0.4));
      const tagTex = (k: number) => canvasTex(256, 128, (cc) => { cc.fillStyle = "rgba(10,18,38,.92)"; cc.fillRect(0, 0, 256, 128); cc.strokeStyle = "#4c8dff"; cc.lineWidth = 3; cc.strokeRect(2, 2, 252, 124); cc.fillStyle = "#33e08a"; cc.fillRect(16, 18, 40, 8); cc.fillStyle = "#cfe0ff"; cc.font = "bold 46px sans-serif"; cc.fillText(["22.4°", "412 kW", "OK"][k], 16, 82); cc.fillStyle = "#4c8dff"; cc.fillRect(16, 100, 160, 6); });
      [[-1.1, 2.9, -0.4, 0], [0.9, 2.8, -0.1, 1], [-0.4, 3.0, 0.3, 2]].forEach(([x, y, z, k]) => { const m = new THREE.Mesh(G(new THREE.PlaneGeometry(0.62, 0.31)), reg(3, new THREE.MeshBasicMaterial({ map: tagTex(k), side: THREE.DoubleSide }), 1)); m.position.set(x, y, z); c.add(m); anim.push(() => m.lookAt(camera.position)); });
      const scan = new THREE.Mesh(G(new THREE.PlaneGeometry(4.0, 3.0)), reg(3, new THREE.MeshBasicMaterial({ color: SIG, side: THREE.DoubleSide, depthWrite: false }), 0.14)); scan.rotation.x = -Math.PI / 2; c.add(scan);
      anim.push((t0) => { scan.position.y = 0.1 + ((t0 * 0.28) % 1) * 2.1; });
    }

    // ---- L5 decisions: a control room with a video wall of live screens and operator desks
    {
      const c = content[4], graphite = std(4, 0x1a2234, { metal: 0.5, rough: 0.35 }), desk = std(4, 0xe6ebf3, { rough: 0.4 });
      box(c, 4.0, 0.02, 3.0, 0, 0, 0, std(4, 0xffffff, { map: floorTex, rough: 0.55 }), 0);
      box(c, 3.5, 1.5, 0.1, 0, 0.02, -1.25, graphite, 0.02);
      [0, 1, 2].forEach((k) => {
        const a = new THREE.Mesh(G(new THREE.PlaneGeometry(1.1, 0.7)), screenMat(k)); a.position.set(-1.15 + k * 1.15, 1.0, -1.195); c.add(a);
        const b = new THREE.Mesh(G(new THREE.PlaneGeometry(1.1, 0.45)), screenMat((k + 1) % 3)); b.position.set(-1.15 + k * 1.15, 0.45, -1.195); c.add(b);
      });
      [-1.0, 0.0, 1.0].forEach((x, k) => {
        box(c, 0.9, 0.04, 0.5, x, 0.5, 0.2, desk); box(c, 0.05, 0.5, 0.4, x - 0.4, 0.02, 0.2, desk); box(c, 0.05, 0.5, 0.4, x + 0.4, 0.02, 0.2, desk);
        const m = box(c, 0.5, 0.3, 0.025, x, 0.72, 0.1, graphite, 0.01); m.rotation.x = -0.12;
        const s = new THREE.Mesh(G(new THREE.PlaneGeometry(0.46, 0.26)), screenMat(k)); s.position.set(0, 0, 0.014); m.add(s);
        box(c, 0.03, 0.2, 0.03, x, 0.54, 0.1, graphite, 0);
        box(c, 0.42, 0.06, 0.42, x, 0.14, 0.95, graphite); box(c, 0.42, 0.34, 0.06, x, 0.2, 1.14, graphite);
      });
      const pk = new THREE.Mesh(G(new THREE.SphereGeometry(0.03, 10, 8)), reg(4, new THREE.MeshBasicMaterial({ color: 0xffffff }), 1)); pk.position.set(0, 1.7, -1.2); c.add(pk);
      anim.push((t0) => { pk.position.x = Math.sin(t0 * 0.9) * 1.5; });
    }

    // Real models: drop /public/models/stack/l1.glb to l5.glb in and each replaces that layer's built-in placeholder.
    // Each file is scaled to fit the slab and set on it, so models can come from any source at any size.
    const loaded: THREE.Object3D[] = [];
    const loader = new GLTFLoader();
    let gone = false;
    for (let i = 0; i < 5; i++) {
      loader.load(`/models/stack/l${i + 1}.glb`, (gltf) => {
        if (gone) return;
        const m = gltf.scene, box3 = new THREE.Box3().setFromObject(m), size = box3.getSize(new THREE.Vector3()), ctr = box3.getCenter(new THREE.Vector3());
        const k = Math.min((W - 0.5) / size.x, (D - 0.4) / size.z, 2.4 / size.y);
        const holder = new THREE.Group(); m.position.set(-ctr.x, -box3.min.y, -ctr.z); holder.add(m); holder.scale.setScalar(k);
        m.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh) return; me.castShadow = me.receiveShadow = true; const arr = Array.isArray(me.material) ? me.material : [me.material]; arr.forEach((mt) => reg(i, mt as THREE.MeshStandardMaterial, 1)); });
        content[i].clear(); content[i].add(holder); loaded.push(holder);
      }, undefined, () => { /* no model for this layer yet: the placeholder stays */ });
    }

    // data climbing the stack, drawn as thin light streaks
    const packets: { m: THREE.Mesh; x: number; z: number; o: number }[] = [];
    for (let k = 0; k < 6; k++) {
      const m = new THREE.Mesh(G(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6)), new THREE.MeshBasicMaterial({ color: 0x9cc4ff, transparent: true }));
      scene.add(m); packets.push({ m, x: -1.7 + k * 0.68, z: -1.1 + (k % 3) * 1.1, o: k / 6 });
    }

    const raycaster = new THREE.Raycaster(), ptr = new THREE.Vector2();
    const hit = (cx: number, cy: number): number => {
      const r = renderer.domElement.getBoundingClientRect();
      ptr.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ptr, camera);
      const h = raycaster.intersectObjects(groups, true)[0];
      if (!h) return -1;
      let o: THREE.Object3D | null = h.object; while (o && !groups.includes(o as THREE.Group)) o = o.parent;
      return o ? groups.indexOf(o as THREE.Group) : -1;
    };

    let az = -0.75, pol = 1.0, dragging = false, moved = 0, lx = 0, ly = 0, hov = -1;
    const cd = renderer.domElement;
    const down = (e: PointerEvent) => { st.current.onTouch(); dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; cd.setPointerCapture(e.pointerId); cd.style.cursor = "grabbing"; };
    const move = (e: PointerEvent) => {
      if (dragging) { const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy); az -= dx * 0.008; pol = Math.max(0.35, Math.min(1.5, pol - dy * 0.006)); return; }
      const h = hit(e.clientX, e.clientY); cd.style.cursor = h >= 0 ? "pointer" : "grab";
      if (h !== hov) { hov = h; if (h >= 0) st.current.onHover(h); }
    };
    const up = (e: PointerEvent) => { if (!dragging) return; dragging = false; cd.style.cursor = "grab"; if (moved < 6) { const h = hit(e.clientX, e.clientY); if (h >= 0) st.current.onPick(h); } };
    cd.style.touchAction = "pan-y"; cd.style.cursor = "grab";
    cd.addEventListener("pointerdown", down); cd.addEventListener("pointermove", move); cd.addEventListener("pointerup", up); cd.addEventListener("pointercancel", up);

    const resize = () => { const w = el.clientWidth || 480, h = el.clientHeight || 540; renderer.setSize(w, h, false); cd.style.width = "100%"; cd.style.height = "100%"; camera.aspect = w / h; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();
    let vis = true; const io = new IntersectionObserver(([en]) => { vis = en.isIntersecting; }); io.observe(el);

    let look = 0, cur = st.current.open, raf = 0, last = performance.now(), clock = 0, first = true;
    const dim = [1, 1, 1, 1, 1];
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!vis || document.hidden) { last = now; return; }
      const s = st.current, dt = s.reduced || first ? 10 : Math.min(0.05, (now - last) / 1000); last = now;
      if (!s.reduced) clock += dt;
      cur += (s.open - cur) * (1 - Math.exp(-dt * 12));
      const gap = 1.25 + 1.75 * cur, sc = 0.7 + 0.3 * cur;
      groups.forEach((g, i) => {
        const ty = (i - 2) * gap + (s.on === i ? 0.25 : 0);
        g.position.y += (ty - g.position.y) * (1 - Math.exp(-dt * 9));
        content[i].scale.setScalar(sc);
        dim[i] += ((s.on === i ? 1 : 0.62) - dim[i]) * (1 - Math.exp(-dt * 8));
      });
      mats.forEach((e) => {
        const d = e.layer >= 0 ? dim[e.layer] : 1, o = e.base * e.k * d;
        e.m.opacity = o; e.m.transparent = o < 0.995 || e.base < 1;
        if (e.base === 0.62) (e.m as THREE.MeshStandardMaterial).emissiveIntensity = s.on === e.layer ? 0.35 : 0;
      });
      anim.forEach((f) => f(clock));
      const y0 = groups[0].position.y, y4 = groups[4].position.y;
      packets.forEach((p) => { const k = (clock * 0.2 + p.o) % 1; p.m.position.set(p.x, y0 + 0.2 + (y4 - y0 + 1.5) * k, p.z); (p.m.material as THREE.MeshBasicMaterial).opacity = Math.sin(k * Math.PI) * 0.8; });
      const r = 14.5 + 12 * cur;
      look += (groups[s.on].position.y * 0.3 - look) * (1 - Math.exp(-dt * 6));
      camera.position.set(r * Math.sin(pol) * Math.sin(az), r * Math.cos(pol) + 0.4 + look, r * Math.sin(pol) * Math.cos(az));
      camera.lookAt(0, look - 0.2, 0);
      renderer.render(scene, camera); first = false;
    };
    raf = requestAnimationFrame(loop);

    return () => {
      gone = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      cd.removeEventListener("pointerdown", down); cd.removeEventListener("pointermove", move); cd.removeEventListener("pointerup", up); cd.removeEventListener("pointercancel", up);
      geos.forEach((g) => g.dispose()); mats.forEach((e) => e.m.dispose()); texs.forEach((t) => t.dispose()); packets.forEach((p) => { p.m.geometry.dispose(); (p.m.material as THREE.Material).dispose(); });
      envTex.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="relative h-[540px] w-full select-none" role="img" aria-label="Five layers, from physical assets at the bottom to decisions at the top, that can be pulled apart and turned" />;
}
