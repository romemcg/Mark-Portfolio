import * as THREE from "three";
import { box, cyl, sphere, std, glow, screen, packets, shade, glbProp } from "../props";
import { damp, type Rig, type SceneDef, type Live } from "../harness";

export const FLEET_DUR = [5200, 5200, 5600, 5600, 5600];
const TRUCK_YAW = 0;
const P = (pts: [number, number][]) => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0.05, z)), true, "catmullrom", 0.4);
const ell = (rx: number, rz: number, n = 20, rot = 0) => P(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const x = Math.cos(a) * rx, z = Math.sin(a) * rz; return [x * Math.cos(rot) - z * Math.sin(rot), x * Math.sin(rot) + z * Math.cos(rot)] as [number, number]; }));
const ROUTES = [ell(21, 11.5), ell(13, 6.5), ell(5.5, 3.2, 14, 0.4)];

export const fleetScene: SceneDef = {
  cams: [
    { pos: [26, 24, 32], look: [0, 0, 0], fov: 32 },
    { pos: [6, 5, 9], look: [0, 3, 0], fov: 34, follow: true },
    { pos: [20, 14, 20], look: [4, 6, -2], fov: 32 },
    { pos: [4, 34, 22], look: [0, 1, 0], fov: 34 },
    { pos: [10, 9, 12], look: [0, 1.5, 0], fov: 34, follow: true },
  ],
  build(rig: Rig): Live {
    const { scene, sun, camera } = rig; sun.position.set(18, 30, 14); sun.target.position.set(0, 0, 0); scene.add(sun.target);
    sun.shadow.camera.left = -34; sun.shadow.camera.right = 34; sun.shadow.camera.top = 34; sun.shadow.camera.bottom = -34;
    const root = new THREE.Group(); scene.add(root);
    const base = new THREE.Mesh(new THREE.BoxGeometry(60, 0.6, 40), std(0xe6e3da, 0.9)); base.position.y = -0.35; base.receiveShadow = true; root.add(base);
    for (const [x, z, w, d] of [[0, 0, 56, 1.6], [0, 0, 1.6, 36]] as const) box(w, 0.08, d, std(0x3b3f48, 0.85), x, 0.04, z, 0, root);
    ROUTES.forEach((r, k) => { const tube = new THREE.Mesh(new THREE.TubeGeometry(r, 160, k === 0 ? 1.15 : 0.9, 6, true), std(0x3b3f48, 0.85)); tube.scale.y = 0.04; tube.position.y = 0.04; tube.receiveShadow = true; root.add(tube); const dash = new THREE.Mesh(new THREE.TubeGeometry(r, 160, 0.05, 4, true), std(0xf1f3f6, 0.7)); dash.scale.y = 0.2; dash.position.y = 0.09; root.add(dash); });
    // city blocks
    const rng = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    for (let i = 0; i < 46; i++) { const x = -26 + rng() * 52, z = -16 + rng() * 32; const near = ROUTES.some((r) => r.getPoints(70).some((p) => Math.hypot(p.x - x, p.z - z) < 3.4)); if (near) continue; const h = 0.8 + rng() * (Math.abs(x) < 8 && Math.abs(z) < 7 ? 6 : 2.6); box(1.6 + rng() * 2, h, 1.6 + rng() * 2, std(0xf2f0ea, 0.7), x, h / 2, z, 0.1, root); }
    for (const [x, z] of [[-24, -14], [24, 14], [-25, 12], [25, -13]]) { cyl(0.12, 0.17, 1.2, std(0x6b5640, 0.9), x, 0.6, z, root); sphere(1, std(0x5fa06b, 0.9), x, 1.6, z, root); }
    // cell mast
    const mast = new THREE.Group(); mast.position.set(8, 0, -13); root.add(mast); cyl(0.18, 0.3, 11, std(0xc9ced8, 0.4, 0.5), 0, 5.5, 0, mast); for (const a of [0, 2.1, 4.2]) { const an = box(0.5, 1.6, 0.2, std(0xf4f6f9, 0.4), Math.cos(a) * 0.6, 10.4, Math.sin(a) * 0.6, 0.05, mast); an.rotation.y = -a; }
    let stepV = 0;
    // cloud platform panel
    const dash = screen(512, 320, (c, w, h) => { c.fillStyle = "rgba(255,255,255,0.97)"; c.beginPath(); c.roundRect(0, 0, w, h, 24); c.fill(); c.fillStyle = "#6b7280"; c.font = "bold 18px Arial"; c.fillText("FLEET PLATFORM", 28, 40); const rows = [["Truck 01", "On route"], ["Truck 02", stepV >= 4 ? "Idling in zone" : "On route"], ["Truck 03", "On route"]]; rows.forEach((r, i) => { c.fillStyle = i === 1 && stepV >= 4 ? "#fff1e6" : "#f3f5f9"; c.beginPath(); c.roundRect(24, 66 + i * 76, w - 48, 62, 14); c.fill(); c.fillStyle = i === 1 && stepV >= 4 ? "#e8590c" : "#2563eb"; c.beginPath(); c.arc(54, 97 + i * 76, 9, 0, 7); c.fill(); c.fillStyle = "#111827"; c.font = "bold 22px 'Space Grotesk', Arial"; c.fillText(r[0], 76, 90 + i * 76); c.fillStyle = "#6b7280"; c.font = "17px Arial"; c.fillText(r[1], 76, 114 + i * 76); }); });
    const dm = new THREE.Mesh(new THREE.PlaneGeometry(10, 6.25), new THREE.MeshBasicMaterial({ map: dash.tex, transparent: true, toneMapped: false })); dm.position.set(-6, 15, -12); root.add(dm);
    // trucks
    const trucks = ROUTES.map((r, i) => { const g = new THREE.Group(); root.add(g); g.add(glbProp("models/CesiumMilkTruck.glb", 5.2, { plain: true, yaw: TRUCK_YAW, bounds: [-1.396, 0, -2.43, 1.396, 2.58, 2.44] })); const pin = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 20), glow(i === 1 ? 0xff8a3a : 0x2f7bff, 1.8)); pin.rotation.x = Math.PI; pin.position.y = 5; g.add(pin); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.06, 10, 40), glow(0x4aa3ff, 1.4)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; g.add(ring); return { g, r, pin, ring, u: i * 0.33, speed: 0.012 + i * 0.002 }; });
    // tracker device above truck 0: exploded unit
    const dev = new THREE.Group(); root.add(dev); box(1.0, 0.18, 0.7, std(0x23262e, 0.4, 0.3), 0, 0, 0, 0.06, dev); box(0.9, 0.04, 0.6, glow(0x2ee59d, 0.8), 0, 0.13, 0, 0.02, dev); const sim = box(0.3, 0.02, 0.4, std(0xd9b44a, 0.3, 0.8), 0.9, 0.45, 0, 0, dev); const ant = cyl(0.03, 0.03, 0.8, std(0x16181d, 0.5), -0.6, 0.55, 0, dev); void sim; void ant; dev.visible = false;
    // geofence ring
    const fence = new THREE.Mesh(new THREE.TorusGeometry(5, 0.1, 10, 80), glow(0xff8a3a, 1.8)); fence.rotation.x = Math.PI / 2; fence.position.set(0, 0.2, 0); fence.visible = false; root.add(fence);
    // signal rings from truck 0 to mast
    const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: 0x4aa3ff, transparent: true, toneMapped: false })); m.visible = false; root.add(m); return m; });
    const curve1 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 3, 0), new THREE.Vector3(4, 14, -8), new THREE.Vector3(8, 10.4, -13)); const curve2 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(8, 10.4, -13), new THREE.Vector3(2, 18, -13), new THREE.Vector3(-4, 15, -12));
    const pk1 = packets(root, curve1, 4, 0x4aa3ff, 0.22), pk2 = packets(root, curve2, 4, 0x38e2a0, 0.22);
    shade(root, true, true);
    let step = 0, show = 0; const tmp = new THREE.Vector3(), tan = new THREE.Vector3(); let idleK = 0;
    return {
      focus() { const p = step === 4 ? trucks[1].g.position : trucks[0].g.position; return [p.x, 2.2, p.z]; },
      onStep(s) { step = s; stepV = s; dash.redraw(); },
      update(t, dt) {
        idleK = damp(idleK, step >= 4 ? 1 : 0, 2.5, dt);
        trucks.forEach((tr, i) => {
          const slow = step === 1 && i === 0 ? 0.15 : 1; const stop = i === 1 ? 1 - idleK : 1; tr.u = (tr.u + dt * tr.speed * slow * stop) % 1;
          tr.r.getPointAt(tr.u, tmp); tr.r.getTangentAt(tr.u, tan); tr.g.position.copy(tmp); tr.g.rotation.y = Math.atan2(tan.x, tan.z);
          tr.pin.position.y = 5 + Math.sin(t * 3 + i) * 0.15; tr.pin.rotation.y = t * 2; const on = step >= 3 ? 1 : 0; tr.pin.visible = step >= 2; tr.ring.visible = on > 0; tr.ring.scale.setScalar(1 + ((t * 0.8 + i) % 1) * 0.8); (tr.ring.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.6 * (1 - ((t * 0.8 + i) % 1));
        });
        const t0 = trucks[0].g.position; show = damp(show, step === 1 ? 1 : 0, 3, dt); dev.visible = show > 0.05; dev.position.set(t0.x, 3.6 + show * 0.5 + Math.sin(t * 2) * 0.1, t0.z); dev.rotation.y = t * 0.6; dev.scale.setScalar(show * 1.5);
        curve1.v0.set(t0.x, 3.2, t0.z); const rings0 = step === 2; rings.forEach((m, i) => { m.visible = rings0; if (rings0) { const k = ((t * 0.7 + i / 3) % 1); m.position.set(t0.x, 3, t0.z); m.rotation.x = Math.PI / 2; m.scale.setScalar(0.5 + k * 5); (m.material as THREE.MeshBasicMaterial).opacity = 1 - k; } });
        pk1.update(t, step === 2 || step >= 3 ? 1 : 0, 0.35); pk2.update(t, step >= 2 ? 1 : 0, 0.35);
        const t1 = trucks[1].g.position; fence.visible = step >= 4; fence.position.set(t1.x, 0.2, t1.z); fence.scale.setScalar(1 + Math.sin(t * 3) * 0.04);
        dm.quaternion.copy(camera.quaternion); dm.scale.setScalar(step >= 2 ? 1 : 0.001);
      },
    };
  },
};
void box;
