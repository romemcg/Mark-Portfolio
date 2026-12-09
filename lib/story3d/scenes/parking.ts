import * as THREE from "three";
import { glbProp, box, cyl, sphere, std, glow, screen, packets, makeCar, shade, emissiveScreen } from "../props";
import { damp, type Rig, type SceneDef, type Live } from "../harness";

const CAR_YAW = Math.PI / 2;
export const PARK_DUR = [4800, 4200, 4800, 6500, 5200];
type KF = number[][];
function at(kf: KF, t: number): number[] { if (t <= kf[0][0]) return kf[0].slice(1); for (let i = 1; i < kf.length; i++) if (t <= kf[i][0]) { const a = kf[i - 1], b = kf[i]; const u = (t - a[0]) / (b[0] - a[0]); const s = u * u * (3 - 2 * u); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * s); } return kf[kf.length - 1].slice(1); }
// car: [t, x, z, yaw]
const CARKF: KF[] = [
  [[0, -26, 0, 0], [4.2, -10.2, 0, 0], [4.8, -10.2, 0, 0]],
  [[0, -10.2, 0, 0], [4.2, -10.2, 0, 0]],
  [[0, -10.2, 0, 0], [0.8, -10.2, 0, 0], [2.8, -3.6, 0, 0], [4.8, 0.2, 0, 0]],
  [[0, 0.2, 0, 0], [2.0, 3.6, 0, 0], [3.2, 4.8, 1.2, -0.6], [5.2, 4.8, 4.6, -1.5708], [6.5, 4.8, 5.0, -1.5708]],
  [[0, 4.8, 5.0, -1.5708], [5.2, 4.8, 5.0, -1.5708]],
];
const BAYX = Array.from({ length: 7 }, (_, i) => -0.4 + i * 2.8);
const OCC_A = [0, 2, 3, 5], OCC_B = [1, 4, 5];

export const parkingScene: SceneDef = {
  cams: [
    { pos: [-17, 9.5, 21], look: [2, 0, 1], fov: 30 },
    { pos: [-15.5, 3.6, 6.5], look: [-10, 1.5, 0], fov: 30 },
    { pos: [-12.5, 4.6, 9.5], look: [-4.5, 1.1, 0], fov: 31 },
    { pos: [4, 13, 19], look: [4.8, 0, 3.2], fov: 30 },
    { pos: [0, 12.5, 16], look: [5, 0, 3], fov: 31 },
  ],
  build(rig: Rig): Live {
    const { scene, sun } = rig; sun.position.set(-8, 20, 14); sun.target.position.set(4, 0, 0); scene.add(sun.target);
    const root = new THREE.Group(); scene.add(root);
    const asphalt = std(0x3b3f47, 0.95), kerb = std(0xbfc4cd, 0.8), line = std(0xf3f4f6, 0.7);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), std(0x9db79a, 1)); g.rotation.x = -Math.PI / 2; g.position.y = -0.03; g.receiveShadow = true; root.add(g);
    box(46, 0.06, 20, asphalt, -2, 0.0, 0.5, 0, root); box(20, 0.06, 4, asphalt, -22, 0, 0, 0, root);
    box(46, 0.12, 1.2, kerb, -2, 0.03, 10.9, 0, root); box(46, 0.12, 1.2, kerb, -2, 0.03, -9.9, 0, root);
    for (let x = -30; x < -6; x += 2.6) box(1.4, 0.01, 0.12, line, x, 0.04, 0, 0, root);
    box(0.12, 0.01, 4, line, -9.6, 0.04, 0, 0, root);
    // bays + sensor pucks
    const pucks: { m: THREE.MeshStandardMaterial; occ: boolean; x: number; z: number }[] = [];
    const bay = (i: number, z: number, occ: boolean, rowSign: number) => {
      const x = BAYX[i]; for (const dx of [-1.3, 1.3]) box(0.1, 0.01, 4.8, line, x + dx, 0.045, z, 0, root);
      const m = glow(occ ? 0xff4d4d : 0x2ee59d, 1.7); cyl(0.2, 0.2, 0.04, m, x, 0.06, z - rowSign * 0.8, root, 20); pucks.push({ m, occ, x, z });
      return x;
    };
    const PAINT = new Set([0xe9ecf1]);void PAINT;
    let vi = 0; const VAR = ["Carmine", "Pearl", "Graphite"];
    const car = (paint: number) => { void VAR; void vi; const group = new THREE.Group(); group.add(glbProp("models/CarConcept.glb", 4.6, { yaw: CAR_YAW, bounds: [-1.27, 0, -1.94, 1.27, 1.15, 2.41], tint: paint, tintNames: /PaletteMaterial00[67]/ })); return { group, wheels: [] as THREE.Mesh[] }; };
    const cols = [0xe9ecf1, 0x1f3b73, 0x9aa3b2, 0xb8332f, 0x2c2f36, 0xd4c6a8, 0x3d6a52];
    let ci = 0;
    BAYX.forEach((x, i) => { const occ = OCC_A.includes(i); bay(i, -5, occ, -1); if (occ) { const c = car(cols[ci++ % cols.length]); c.group.position.set(x, 0.0, -5); c.group.rotation.y = Math.PI / 2; root.add(c.group); } });
    BAYX.forEach((x, i) => { const occ = OCC_B.includes(i); bay(i, 5, occ, 1); if (occ) { const c = car(cols[ci++ % cols.length]); c.group.position.set(x, 0.0, 5); c.group.rotation.y = -Math.PI / 2; root.add(c.group); } });
    const targetPuck = pucks[7 + 2]; // row B bay index 2
    // moving car
    const hero = car(0x2f6bd1); root.add(hero.group); hero.group.scale.setScalar(1);
    // gate, booth, barrier
    box(1.0, 1.2, 1.0, std(0xe8ebf0, 0.5), -5, 0.6, 2.5, 0.05, root); box(1.04, 0.06, 1.04, std(0x2d6cdf, 0.5), -5, 1.22, 2.5, 0, root);
    box(1.0, 1.2, 1.0, std(0xe8ebf0, 0.5), -5, 0.6, -2.6, 0.05, root);
    const pivot = new THREE.Group(); pivot.position.set(-5, 1.0, 2.0); root.add(pivot);
    const arm = box(0.1, 0.1, 3.7, std(0xf5f5f5, 0.5), 0, 0, -1.85, 0, pivot);
    for (let i = 0; i < 5; i++) box(0.11, 0.11, 0.32, std(0xd9362f, 0.5), 0, 0, -0.35 - i * 0.72, 0, pivot); void arm;
    // ANPR gantry
    cyl(0.1, 0.12, 4.2, std(0x6b7384, 0.5, 0.6), -9.6, 2.1, 2.5, root); box(0.2, 0.2, 2.7, std(0x6b7384, 0.5, 0.6), -9.6, 4.15, 1.2, 0.02, root);
    const cam = new THREE.Group(); cam.position.set(-9.6, 3.9, 0.1); cam.rotation.z = 0; root.add(cam);
    box(0.5, 0.26, 0.26, std(0xf2f4f8, 0.35, 0.2), 0, 0, 0, 0.06, cam); const lens = cyl(0.1, 0.1, 0.1, std(0x0f1218, 0.2, 0.5), 0.3, -0.03, 0, cam); lens.rotation.z = Math.PI / 2; cyl(0.14, 0.14, 0.03, glow(0xff5252, 1.2), 0.27, -0.03, 0, cam).rotation.z = Math.PI / 2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.25, 4.1, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0x7cc0ff, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }));
    cone.position.set(-8.4, 2.25, 0.1); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-2.4, 3.3, 0).normalize()); root.add(cone);
    // cabinet and mast
    box(0.8, 1.5, 0.5, std(0x7f8896, 0.4, 0.5), -10.8, 0.75, 3.4, 0.03, root); cyl(0.07, 0.09, 7, std(0x6b7384, 0.5, 0.6), -12.5, 3.5, 3.4, root); box(0.5, 0.9, 0.12, std(0xf3f5f8, 0.4), -12.5, 7.2, 3.4, 0.03, root);
    // availability pylon
    const disp = screen(256, 192, () => {}); void disp;
    let free = 7; const sg = screen(320, 240, (c, w, h) => { c.fillStyle = "#0a0f1d"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fb2ff"; c.font = "bold 26px 'Space Grotesk', Arial"; c.textAlign = "center"; c.fillText("LEVEL P1", w / 2, 46); c.fillStyle = "#6f7a92"; c.font = "bold 20px Arial"; c.fillText("AVAILABLE", w / 2, 84); c.fillStyle = free > 0 ? "#3be8a4" : "#ff5a5a"; c.font = "bold 110px 'Space Grotesk', Arial"; c.fillText(String(free), w / 2, 190); });
    box(0.5, 4.2, 0.5, std(0x2b303b, 0.5, 0.4), -7.4, 2.1, -3.4, 0.03, root); const sb = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.35), emissiveScreen(sg.tex, 1)); sb.position.set(-7.4, 3.3, -3.12); root.add(sb); box(2.0, 1.55, 0.2, std(0x1a1d25, 0.5, 0.4), -7.4, 3.3, -3.25, 0.05, root);
    // find-my-car pin and path
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 20), glow(0x4aa3ff, 2.2)); pin.rotation.x = Math.PI; pin.position.set(4.8, 3.4, 5.0); root.add(pin);
    const pathPts = [new THREE.Vector3(-6, 0.08, 0), new THREE.Vector3(4.8, 0.08, 0), new THREE.Vector3(4.8, 0.08, 2.6)];
    const path = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pathPts), new THREE.LineBasicMaterial({ color: 0x4aa3ff, transparent: true, opacity: 0 })); root.add(path);
    const pathTube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pathPts, false, "catmullrom", 0.1), 40, 0.09, 8), glow(0x4aa3ff, 1.8)); (pathTube.material as THREE.Material).transparent = true; (pathTube.material as THREE.MeshStandardMaterial).opacity = 0; root.add(pathTube);
    // lamps
    for (const [x, z] of [[-3, -9], [9, -9], [-3, 9.8], [9, 9.8]]) { cyl(0.06, 0.08, 5, std(0x555c6b, 0.5, 0.6), x, 2.5, z, root); box(0.9, 0.08, 0.3, glow(0xfff2cf, 1.1), x, 5.0, z + (z > 0 ? -0.4 : 0.4), 0, root); }
    for (const [x, z] of [[14, -10.6], [-14, 10.5], [20, 10.5]]) { cyl(0.1, 0.14, 1.0, std(0x6b5640, 0.9), x, 0.5, z, root); sphere(1.2, std(0x4f8a5b, 0.9), x, 2.0, z, root); }

    const c1 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-9.2, 3.9, 0.1), new THREE.Vector3(-10, 3.4, 2.4), new THREE.Vector3(-10.8, 1.5, 3.2));
    const c2 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-10.8, 1.6, 3.4), new THREE.Vector3(-11.8, 4.6, 3.4), new THREE.Vector3(-12.5, 7.2, 3.4));
    const p1 = packets(root, c1, 4, 0x7cc0ff, 0.06), p2 = packets(root, c2, 4, 0x38e2a0, 0.06);
    const sgBoard = { redrawFree(n: number) { free = n; sg.redraw(); } };
    let step = 0, t0 = 0, now = 0, arm_a = 0, flash = 0, parked = false, lastY = 0; const pos = new THREE.Vector3(), prev = new THREE.Vector3();
    shade(root, true, true);
    return {
      onStep(s) { step = s; t0 = now; },
      update(t, dt) {
        now = t; const st = Math.min(t - t0, PARK_DUR[step] / 1000);
        const k = at(CARKF[step], st); prev.copy(pos); pos.set(k[0], 0, k[1]);
        hero.group.position.copy(pos); hero.group.rotation.y = k[2]; const sp = pos.distanceTo(prev) / 0.36; hero.wheels.forEach((w) => (w.rotation.y -= sp * Math.sign(1)));
        void lastY;
        const openWant = (step === 2 && st > 0.2 && st < 4.4) || (step === 3 && st < 1.6) ? 1.35 : 0; arm_a = damp(arm_a, openWant, 5, dt); pivot.rotation.x = arm_a;
        const scan = step === 1; flash = damp(flash, scan ? 0.22 + 0.08 * Math.sin(t * 9) : 0, 8, dt); (cone.material as THREE.MeshBasicMaterial).opacity = flash;
        const isParked = step >= 3 && (step > 3 || st > 5.0); if (isParked !== parked) { parked = isParked; targetPuck.m.emissive.set(parked ? 0xff4d4d : 0x2ee59d); sgBoard.redrawFree(parked ? 6 : 7); }
        pin.visible = step === 4; pin.position.y = 3.2 + Math.sin(t * 3) * 0.2; pin.rotation.y = t * 2;
        (path.material as THREE.LineBasicMaterial).opacity = step === 4 ? 0.6 : 0; const pm = pathTube.material as THREE.MeshStandardMaterial; pm.opacity = damp(pm.opacity, step === 4 ? 0.85 : 0, 4, dt);
        p1.update(t, step === 1 || step === 2 ? 1 : 0, 0.5); p2.update(t, step >= 1 && step <= 3 ? 1 : 0, 0.35);
        pucks.forEach((p) => { p.m.emissiveIntensity = 1.5 + Math.sin(t * 2 + p.x) * 0.25; });
      },
    };
  },
};
