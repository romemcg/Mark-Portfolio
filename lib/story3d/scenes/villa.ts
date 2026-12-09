import * as THREE from "three";
import { glbProp, box, cyl, sphere, std, glow, glass, screen, emissiveScreen, packets, makePerson, shade } from "../props";
import { damp, type Rig, type SceneDef, type Live } from "../harness";

export const VILLA_DUR = [5200, 4600, 4800, 5400, 5200];
type KF = number[][];
function at(kf: KF, t: number): number[] { if (t <= kf[0][0]) return kf[0].slice(1); for (let i = 1; i < kf.length; i++) if (t <= kf[i][0]) { const a = kf[i - 1], b = kf[i]; const u = (t - a[0]) / (b[0] - a[0]); const s = u * u * (3 - 2 * u); return a.slice(1).map((v, k) => v + (b[k + 1] - v) * s); } return kf[kf.length - 1].slice(1); }
// resident: [t, x, z]; ground floor y=0
const RES: KF[] = [
  [[0, 10.5, 7.2], [3.6, 7.9, 2.6], [5.2, 7.9, 2.6]],
  [[0, 7.9, 2.6], [1.0, 6.2, 2.6], [4.6, -1.6, 3.4]],
  [[0, -1.6, 3.4], [4.8, 1.2, 1.2]],
  [[0, 1.2, 1.2], [2.0, 1.2, 1.2], [4.4, 6.2, 2.6], [5.4, 7.9, 2.6]],
  [[0, 7.9, 2.6], [1.6, 7.9, 2.6], [5.2, 10.5, 7.2]],
];

export const villaScene: SceneDef = {
  cams: [
    { pos: [16, 11, 19], look: [0.5, 2.2, 2.5], fov: 30 },
    { pos: [11.5, 8.5, 14.5], look: [1.8, 1.6, 2.6], fov: 30 },
    { pos: [8, 8.6, 15], look: [-1.5, 2.0, 2], fov: 30 },
    { pos: [17, 11.5, 20], look: [0, 3, 1], fov: 32 },
    { pos: [-2, 12, 17], look: [1, 3.5, 1], fov: 33 },
  ],
  build(rig: Rig): Live {
    const { scene, sun } = rig; sun.intensity = 2.0; sun.position.set(10, 18, 14); sun.target.position.set(0, 2, 2); scene.add(sun.target);
    const root = new THREE.Group(); scene.add(root);
    const render = std(0xe8e0d2, 0.9), stone = std(0xc9c5bb, 0.85), wood = std(0x9b7a55, 0.55), dark = std(0x2a2d35, 0.5, 0.3), conc = std(0xb7bbc4, 0.9);
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), std(0x9cc29a, 1)); lawn.rotation.x = -Math.PI / 2; lawn.position.y = -0.03; lawn.receiveShadow = true; root.add(lawn);
    box(26, 0.2, 20, std(0xd8d4c9, 0.8), 0, -0.1, 3, 0, root); box(3.2, 0.06, 9, std(0xcfcac0, 0.7), 4, 0.0, 12, 0, root);
    // pool terrace
    box(7, 0.1, 4, std(0xd0cbc0, 0.6), -5.5, 0.0, 10, 0, root); box(5.6, 0.06, 2.8, glow(0x5cc7e8, 0.55), -5.5, 0.03, 10, 0, root);
    // structure: ground + upper volume, flat roofs, large glazing
    const W = 14, D = 9, H = 3.2;
    box(W, 0.3, D, conc, 0, 0.0 - 0.15 + 0.15, 0, 0, root).position.y = -0.05;
    box(7.3, 0.3, D + 0.1, conc, -3.5, H, 0, 0, root); box(7.5, 0.3, D - 0.8, conc, -3.5, 2 * H + 0.15, 0, 0, root); // roof of upper
    box(W, H, 0.3, render, 0, H / 2, -D / 2, 0, root); box(0.3, H, D, render, -W / 2, H / 2, 0, 0, root); box(0.3, H, 3.4, render, W / 2, H / 2, -2.8, 0, root); box(0.3, H, 1.6, render, W / 2, H / 2, 3.9, 0, root); box(0.3, 0.9, 1.3, render, W / 2, H - 0.45, 2.6, 0, root);
    // upper volume set back (bedroom suite): x -7..4
    box(7, 3.1, 0.3, render, -3.5, H + 1.7, -D / 2 + 0.4, 0, root); box(0.3, 3.1, D - 0.8, render, -7, H + 1.7, 0, 0, root); box(0.3, 3.1, D - 0.8, render, 0, H + 1.7, 0, 0, root);
    // interior ground floor: living (x -7..0), kitchen (0..7)
    { const fl = screen(512, 512, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = ["#b48a5e", "#a9804f", "#bc9467", "#a47a4a"][i % 4]; c.fillRect(0, (i * h) / 16, w, h / 16 - 2); } }); fl.tex.wrapS = fl.tex.wrapT = THREE.RepeatWrapping; fl.tex.repeat.set(2, 1.2); const fm = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 0.04, D - 0.4), new THREE.MeshStandardMaterial({ map: fl.tex, roughness: 0.45 })); fm.position.set(0, 0.12, 0); fm.receiveShadow = true; root.add(fm); }
    const sofa = glbProp("models/GlamVelvetSofa.glb", 2.9, { yaw: Math.PI, bounds: [-1.114, 0, -0.628, 1.074, 0.788, 0.395] }); sofa.position.set(-3.4, 0.14, 0.9); root.add(sofa);
    box(2.8, 0.03, 1.8, std(0xe4ddcf, 1), -3.2, 0.06, 2.6, 0, root);
    for (const [x, z, yaw] of [[-5.6, 2.8, -0.9], [-0.9, 2.8, 0.9]] as const) { const ch = glbProp("models/SheenChair.glb", 1.0, { yaw: 0, bounds: [-0.414, 0, -0.277, 0.413, 0.686, 0.294] }); ch.position.set(x, 0.14, z); ch.rotation.y = yaw + Math.PI; root.add(ch); }
    for (const x of [2.4, 3.6, 4.8]) { const st = glbProp("models/SheenChair.glb", 0.62, { yaw: 0, bounds: [-0.414, 0, -0.277, 0.413, 0.686, 0.294] }); st.position.set(x, 0.14, 0.5); st.rotation.y = Math.PI; root.add(st); }
    box(4.2, 2.3, 0.08, std(0x1b1f27, 0.3, 0.2), -3.6, 1.7, -4.2, 0, root); box(3.8, 0.4, 0.5, wood, -3.6, 0.35, -3.95, 0, root);
    box(1.2, 0.04, 0.8, std(0xcfd6e2, 0.1, 0.2), -3.2, 0.42, 2.5, 0, root);
    box(1.5, 0.3, 0.9, wood, -3.2, 0.2, 3.3, 0.05, root);
    box(3.6, 1.0, 1.1, std(0xe9e6df, 0.4), 4, 0.5, -1.0, 0.04, root); box(3.8, 0.06, 1.2, std(0x22252d, 0.3, 0.3), 4, 1.02, -1.0, 0, root);
    box(6.0, 2.2, 0.6, std(0xdad5ca, 0.6), 3.5, 1.1, -4.0, 0.04, root);
    // pendant lights (emissive, change with state)
    const pend: THREE.Mesh[] = []; for (const x of [3, 5]) { cyl(0.01, 0.01, 1.0, dark, x, 2.7, -1.0, root); pend.push(sphere(0.2, glow(0xffe2a8, 1.4), x, 2.15, -1.0, root)); }
    const lamp = cyl(0.3, 0.4, 0.5, glow(0xffe2a8, 1.2), -3.2, 2.5, 1.0, root); pend.push(lamp as unknown as THREE.Mesh);
    // smart devices: hub, thermostat, AC, occupancy sensor, smart lock, energy meter
    const thermoScr = screen(128, 128, () => {}); void thermoScr;
    let temp = 27; const th = screen(128, 128, (c, w, h) => { c.fillStyle = "#101521"; c.fillRect(0, 0, w, h); c.fillStyle = "#e8f0ff"; c.font = "bold 54px 'Space Grotesk', Arial"; c.textAlign = "center"; c.fillText(`${temp}°`, w / 2, 78); c.fillStyle = temp <= 24 ? "#6cc4ff" : "#ffb35c"; c.font = "bold 18px Arial"; c.fillText(temp <= 24 ? "COOLING" : "IDLE", w / 2, 108); });
    const thm = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), emissiveScreen(th.tex, 0.95)); thm.position.set(0.15, 1.5, -4.15 + 0.4); root.add(thm);
    const hub = cyl(0.14, 0.16, 0.12, std(0xf4f6fa, 0.3), -0.6, 0.62, -3.6, root); const hubRing = cyl(0.12, 0.12, 0.02, glow(0x4aa3ff, 1.6), -0.6, 0.69, -3.6, root); void hub;
    box(0.2, 1.2, 0.1, wood, -5.6, 0.7, -3.0, 0.02, root);
    const ac = box(1.5, 0.34, 0.28, std(0xf6f8fb, 0.3), -3.4, 2.6, -D / 2 + 0.35, 0.1, root); void ac;
    const acLed = box(1.2, 0.03, 0.02, glow(0x4aa3ff, 0.0), -3.4, 2.46, -D / 2 + 0.5, 0, root);
    const occ = cyl(0.11, 0.11, 0.05, std(0xf4f6f9, 0.4), -3.0, 3.05, 0.8, root); const occRing = cyl(0.07, 0.07, 0.02, glow(0x4aa3ff, 1.6), -3.0, 3.01, 0.8, root); void occ;
    // side entrance door with smart lock (right wall, facing the camera)
    const door = new THREE.Group(); door.position.set(W / 2, 0, 2.05); root.add(door); box(0.09, 2.3, 1.1, std(0x35302b, 0.6), 0, 1.15, 0.55, 0.02, door);
    const lock = cyl(0.06, 0.06, 0.05, glow(0xff5a5a, 1.8), 0.1, 1.1, 0.95, door); lock.rotation.z = Math.PI / 2;
    box(0.12, 2.4, 0.12, dark, W / 2, 1.2, 1.98, 0, root); box(0.12, 2.4, 0.12, dark, W / 2, 1.2, 3.22, 0, root); box(0.12, 0.12, 1.3, dark, W / 2, 2.42, 2.6, 0, root);
    // curtains (scale in x)
    const curt = [-6.6, -1.2].map((x) => { const g = new THREE.Group(); g.position.set(x, 0, 4.2); const m = box(1.2, 2.9, 0.08, std(0xd8cdb8, 1), 1.1, 1.6, 0, 0.03, g); m.name = "c"; root.add(g); return g; });
    // solar + condenser on roof
    const solar: THREE.Mesh[] = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = box(1.7, 0.05, 1.0, std(0x16294a, 0.2, 0.7), -6.2 + i * 1.9, 2 * H + 0.5 + 0.05, -1.4 + j * 1.2, 0.01, root); p.rotation.x = -0.25; solar.push(p); }
    box(1.0, 0.8, 0.6, std(0xdfe3ea, 0.5, 0.3), -1.1, 2 * H + 0.7, 0.5, 0.05, root); const fan = cyl(0.28, 0.28, 0.04, dark, -1.1, 2 * H + 1.12, 0.5, root);
    // energy meter + display on side
    let kw = 1.8; const em = screen(192, 96, (c, w, h) => { c.fillStyle = "#0e1320"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fb2ff"; c.font = "bold 16px Arial"; c.fillText("HOME LOAD", 12, 24); c.fillStyle = "#e8f0ff"; c.font = "bold 44px 'Space Grotesk', Arial"; c.fillText(kw.toFixed(1) + " kW", 12, 74); });
    box(0.8, 1.0, 0.3, std(0xcfd4dd, 0.4, 0.4), 7.2, 1.2, 1.5, 0.04, root); const emm = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), emissiveScreen(em.tex, 1)); emm.position.set(7.2, 1.3, 1.66); root.add(emm);
    // upper floor: bed, wardrobe
    box(2.2, 0.4, 1.9, std(0x6b5640, 0.7), -3.3, H + 0.35, -2.4, 0.04, root); box(2.1, 0.28, 1.8, std(0xf4f1ea, 0.95), -3.3, H + 0.7, -2.4, 0.1, root); box(0.12, 1.1, 2.1, std(0x5a4632, 0.7), -4.45, H + 1.0, -2.4, 0.03, root); box(2.4, 2.4, 0.6, std(0xdad5ca, 0.6), -5.5, H + 1.35, -3.9, 0.04, root);
    box(6.8, 0.04, D - 1.2, std(0xcdb99a, 0.45), -3.5, H + 0.17, 0, 0, root);
    const bedLamp = cyl(0.12, 0.15, 0.2, glow(0xffe2a8, 1.0), -2.1, H + 1.0, -3.4, root); pend.push(bedLamp as unknown as THREE.Mesh);
    for (const [x, z] of [[-6.4, -3.6], [6.4, 3.6], [-0.4, 3.8]]) { cyl(0.22, 0.17, 0.4, std(0xe9e4da, 0.6), x, 0.22, z, root); sphere(0.42, std(0x3f7a4d, 0.8), x, 0.78, z, root); sphere(0.3, std(0x4f9460, 0.8), x + 0.15, 1.1, z, root); }
    box(1.6, 1.1, 0.04, std(0xc9b79a, 0.6), -6.8, 1.9, 0.3, 0, root).rotation.y = Math.PI / 2;
    // extra realism: window mullions, wall art, loungers, hedge, driveway car, garden lights
    for (const x of [-5.25, -3.5, -1.75]) box(0.04, H - 0.3, 0.05, dark, x, H / 2, 4.5, 0, root);
    box(1.4, 0.9, 0.04, std(0x2d4a6b, 0.5), -6.85, 1.9, -1.5, Math.PI / 2, root); box(1.0, 0.7, 0.04, std(0xc98f4a, 0.5), -6.85, 1.8, 1.8, Math.PI / 2, root);
    for (const dx of [-7.2, -5.6]) { box(0.7, 0.12, 1.8, std(0xf1ede4, 0.8), dx, 0.22, 10, 0, root); box(0.7, 0.4, 0.06, std(0xf1ede4, 0.8), dx, 0.45, 9.1, 0, root); }
    for (let i = 0; i < 14; i++) sphere(0.55, std(0x3f7a4d, 0.9), -12 + i * 1.3, 0.55, 15.5, root);
    for (const [gx, gz] of [[-1, 8], [9, 8], [9, 15]] as const) { cyl(0.04, 0.04, 0.5, dark, gx, 0.25, gz, root); sphere(0.1, glow(0xffe2a8, 1.2), gx, 0.55, gz, root); }
    // trees
    for (const [x, z] of [[-10, 3], [10, 6], [-9, 12]]) { cyl(0.12, 0.2, 1.8, std(0x6b5640, 0.9), x, 0.9, z, root); sphere(1.4, std(0x4f8a5b, 0.9), x, 2.7, z, root); }
    const person = makePerson(0x3a5b8c); root.add(person);
    // data from devices to hub to app (phone icon floating above resident)
    const phone = box(0.1, 0.18, 0.012, glow(0x9cd0ff, 1.5), 0.25, 1.35, 0.1, 0.01, person);
    const c1 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.6, 0.8, -3.6), new THREE.Vector3(0, 4.6, -1), new THREE.Vector3(-1.5, 7.4, 0.5));
    const c2 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.6, 0.8, -3.6), new THREE.Vector3(-3, 3.8, -3), new THREE.Vector3(-3.4, 2.5, -4.0));
    const p1 = packets(root, c1, 5, 0x4aa3ff, 0.07), p2 = packets(root, c2, 4, 0x38e2a0, 0.06);
    void phone; shade(root, true, true);
    const prevP = new THREE.Vector3(); let yawP = 0; let step = 0, t0 = 0, now = 0, cu = 0, lit = 0, cool = 0, locked = 1, doorA = 0, shown = 27, shownKw = 1.8;
    return {
      onStep(s) { step = s; t0 = now; },
      update(t, dt) {
        now = t; const st = Math.min(t - t0, VILLA_DUR[step] / 1000);
        const r = at(RES[step], st); person.position.set(r[0], 0, r[1]);
        if (prevP.distanceToSquared(person.position) > 1e-6) { const a = Math.atan2(-(person.position.z - prevP.z), person.position.x - prevP.x) - Math.PI / 2 + Math.PI / 2; let da = a - yawP; da = Math.atan2(Math.sin(da), Math.cos(da)); yawP += da * Math.min(1, dt * 6); } person.rotation.y = yawP + 0; prevP.copy(person.position);
        const home = step < 3 || (step === 3 && st < 2.2);
        const wantLit = step >= 1 && home ? 1 : 0; lit = damp(lit, wantLit, 2.5, dt);
        pend.forEach((m, i) => { (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.1 + lit * (i === 3 ? 1.2 : 1.6); });
        const wantCool = step === 2 || (step === 3 && st < 2.2) ? 1 : 0; cool = damp(cool, step >= 2 && home ? 1 : 0, 2, dt); void wantCool;
        (acLed.material as THREE.MeshStandardMaterial).emissiveIntensity = cool * 2.4;
        const wantTemp = step >= 2 && home ? 24 : step >= 3 ? 27 : 27; if (Math.abs(shown - wantTemp) > 0.05) { shown = damp(shown, wantTemp, 0.5, dt); const rt = Math.round(shown); if (rt !== temp) { temp = rt; th.redraw(); } }
        const wantKw = step === 2 ? 3.4 : step === 1 ? 2.1 : step === 3 && st > 2.5 ? 0.6 : step === 4 ? 0.5 : 1.8; shownKw = damp(shownKw, wantKw, 1.2, dt); if (Math.abs(shownKw - kw) > 0.08) { kw = shownKw; em.redraw(); }
        cu = damp(cu, step === 1 || step === 2 ? 0.7 : 0, 2, dt); curt.forEach((g) => { g.children[0].scale.x = 1 - cu; g.children[0].position.x = 1.1 * (1 - cu) * 0 + (1.1 - 1.1 * cu); });
        locked = damp(locked, (step === 0 && st < 3.2) || (step === 4 && st > 1.8) ? 1 : 0, 6, dt); (lock.material as THREE.MeshStandardMaterial).emissive.setRGB(1 - (1 - locked) * 0.8, 0.35 + (1 - locked) * 0.65, 0.35 * locked + 0.3 * (1 - locked));
        doorA = damp(doorA, (step === 0 && st > 3.6) || (step === 1 && st < 2.0) || (step === 3 && st > 3.4) || (step === 4 && st < 1.8) ? 1.35 : 0, 3, dt); door.rotation.y = -doorA;
        (occRing.material as THREE.MeshStandardMaterial).emissiveIntensity = home && step >= 1 ? 2.4 : 0.15; (hubRing.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.4 + Math.sin(t * 3) * 0.5;
        fan.rotation.y = t * 9; solar.forEach((s2) => ((s2.material as THREE.MeshStandardMaterial).emissive.setRGB(0, 0.02, 0.05 + (step === 4 ? 0.05 : 0))));
        p1.update(t, step === 0 && st > 3 || step === 3 ? 1 : 0, 0.4); p2.update(t, step === 2 ? 1 : 0, 0.4);
      },
    };
  },
};
