import * as THREE from "three";
import { box, cyl, sphere, std, glow, screen, emissiveScreen, packets, shade } from "../props";
import { damp, type Rig, type SceneDef, type Live } from "../harness";

export const MAINT_DUR = [4200, 4200, 4800, 5200, 5200];
const SEV = [0.04, 0.05, 0.38, 0.85, 0.85];

export const maintenanceScene: SceneDef = {
  cams: [
    { pos: [7.5, 3.6, 9], look: [0, 1.0, 0], fov: 30 },
    { pos: [4.2, 2.8, 6.6], look: [0.4, 1.6, -0.2], fov: 32 },
    { pos: [5.5, 3.4, 8], look: [0.2, 1.3, 0], fov: 30 },
    { pos: [4.6, 3.0, 7.2], look: [0.3, 1.9, -0.3], fov: 32 },
    { pos: [8.5, 4.2, 9.5], look: [0.4, 1.5, 0], fov: 30 },
  ],
  build(rig: Rig): Live {
    const { scene, sun } = rig; sun.position.set(6, 12, 8); sun.target.position.set(0, 1, 0); scene.add(sun.target); sun.shadow.camera.left = -9; sun.shadow.camera.right = 9; sun.shadow.camera.top = 9; sun.shadow.camera.bottom = -9;
    const root = new THREE.Group(); scene.add(root);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), std(0xc9ccd2, 0.85)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);
    for (const z of [-3.2, 3.6]) box(14, 0.01, 0.16, std(0xf2c230, 0.6), 0, 0.006, z, 0, root);
    box(30, 6, 0.3, std(0xdfe2e8, 0.8), 0, 3, -6, 0, root); for (let i = -6; i <= 6; i++) box(0.05, 6, 0.06, std(0xb8bdc8, 0.7), i * 2.2, 3, -5.82, 0, root);
    // pipe rack behind
    for (const y of [3.4, 3.9]) { const p = cyl(0.14, 0.14, 24, std(0x8f98a8, 0.35, 0.7), 0, y, -5.4, root); p.rotation.z = Math.PI / 2; }
    // skid
    const skid = new THREE.Group(); root.add(skid);
    box(4.6, 0.18, 1.5, std(0x40454f, 0.6, 0.4), 0, 0.28, 0, 0.03, skid); for (const x of [-2, 2]) for (const z of [-0.55, 0.55]) box(0.3, 0.2, 0.3, std(0x8a929f, 0.5, 0.5), x, 0.1, z, 0, skid);
    const motor = cyl(0.55, 0.55, 1.9, std(0x1c5fc1, 0.35, 0.5), -1.25, 0.98, 0, skid, 36); motor.rotation.z = Math.PI / 2;
    for (let i = 0; i < 9; i++) { const f = cyl(0.6, 0.6, 0.05, std(0x1a54ac, 0.4, 0.5), -2.05 + i * 0.2, 0.98, 0, skid, 36); f.rotation.z = Math.PI / 2; }
    box(0.5, 0.35, 0.6, std(0x23262e, 0.5, 0.4), -1.2, 1.7, 0, 0.04, skid); // terminal box
    const fanCap = cyl(0.5, 0.5, 0.3, std(0x16191f, 0.5, 0.3), -2.35, 0.98, 0, skid); fanCap.rotation.z = Math.PI / 2;
    const guard = box(0.9, 0.62, 0.78, std(0xf2c230, 0.5), 0.12, 0.98, 0, 0.06, skid); void guard;
    const shaft = cyl(0.07, 0.07, 1.2, std(0xc7ccd6, 0.2, 0.9), 0.1, 0.98, 0, skid); shaft.rotation.z = Math.PI / 2;
    const bearing = cyl(0.3, 0.3, 0.4, std(0x4b5160, 0.4, 0.7), 0.95, 0.98, 0, skid); bearing.rotation.z = Math.PI / 2;
    const volute = cyl(0.8, 0.8, 0.7, std(0x5d6472, 0.45, 0.6), 1.7, 0.98, 0, skid, 40); volute.rotation.z = Math.PI / 2; const cap = cyl(0.55, 0.6, 0.18, std(0x6e7686, 0.4, 0.6), 2.12, 0.98, 0, skid); cap.rotation.z = Math.PI / 2;
    const dis = cyl(0.2, 0.2, 1.4, std(0x7d8696, 0.4, 0.6), 1.7, 1.9, 0, skid); void dis; const sup = cyl(0.26, 0.26, 1.4, std(0x7d8696, 0.4, 0.6), 2.8, 0.98, 0, skid); sup.rotation.z = Math.PI / 2;
    for (const [x, y] of [[1.7, 1.4], [2.35, 0.98]]) { const fl = cyl(0.34, 0.34, 0.06, std(0x4b5160, 0.5, 0.6), x, y, 0, skid); if (x > 2) fl.rotation.z = Math.PI / 2; }
    const hp = cyl(0.2, 0.2, 5, std(0x7d8696, 0.4, 0.6), 1.7, 3.9, 0, skid); void hp;
    // sensors: vibration puck on the bearing housing, temperature probe
    const vib = box(0.2, 0.12, 0.2, std(0xf4f6f9, 0.35), 0.95, 1.33, 0, 0.03, skid); const vled = cyl(0.04, 0.04, 0.02, glow(0x2ee59d, 2.2), 0.95, 1.4, 0, skid); void vib;
    const heat = sphere(0.36, new THREE.MeshBasicMaterial({ color: 0xff4d2e, transparent: true, opacity: 0, depthWrite: false }), 0.95, 0.98, 0, skid); heat.scale.set(1.2, 1, 1);
    // floating monitor with live waveform
    const W = 512, H = 288; let sev = 0.04, tick = 0;
    const wave = screen(W, H, (c, w, h) => {
      c.fillStyle = "#0b1020"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fb2ff"; c.font = "bold 20px 'Space Grotesk', Arial"; c.fillText("BEARING VIBRATION", 18, 32);
      c.fillStyle = sev < 0.25 ? "#3be8a4" : sev < 0.6 ? "#ffc15c" : "#ff6a5c"; c.font = "bold 20px Arial"; c.textAlign = "right"; c.fillText(sev < 0.25 ? "NORMAL" : sev < 0.6 ? "DRIFTING" : "ANOMALY", w - 18, 32); c.textAlign = "left";
      c.strokeStyle = "#ff6a5c55"; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(18, 112); c.lineTo(w - 18, 112); c.stroke(); c.setLineDash([]); c.fillStyle = "#ff6a5caa"; c.font = "13px Arial"; c.fillText("ALERT LIMIT", 20, 106);
      c.strokeStyle = sev < 0.25 ? "#3be8a4" : sev < 0.6 ? "#ffc15c" : "#ff6a5c"; c.lineWidth = 2.5; c.beginPath();
      for (let x = 18; x <= w - 18; x += 2) { const u = x * 0.09 + tick; const amp = 16 + sev * 70; const y = 190 + Math.sin(u) * amp * 0.5 + Math.sin(u * 2.7 + 1) * amp * 0.25 * (0.3 + sev) + (sev > 0.3 ? (Math.sin(u * 9.3) * Math.sin(u * 0.5)) * sev * 34 : 0); if (x === 18) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke(); c.lineWidth = 1; c.fillStyle = "#6f7a92"; c.font = "13px Arial"; c.fillText("Illustrative signal. Not measured data.", 18, h - 14);
    });
    const mon = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.46), emissiveScreen(wave.tex, 1)); mon.position.set(0.2, 3.0, -1.3); root.add(mon); box(2.7, 1.56, 0.08, std(0x14171f, 0.4, 0.4), 0.2, 3.0, -1.34, 0.04, root); cyl(0.04, 0.05, 2.2, std(0x40454f, 0.5, 0.5), 0.2, 1.1, -1.34, root);
    const c1 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.95, 1.45, 0), new THREE.Vector3(0.7, 2.6, -0.6), new THREE.Vector3(0.3, 2.8, -1.2)); const p1 = packets(root, c1, 4, 0x7cc0ff, 0.045);
    shade(root, true, true);
    let step = 0, t0 = 0, now = 0, lastTick = 0; const dflt = new THREE.Vector3();
    return {
      onStep(s) { step = s; t0 = now; },
      update(t) {
        now = t; void t0; const dt = 0.016; sev = damp(sev, SEV[step], 1.2, dt);
        skid.position.set((Math.sin(t * 61) + Math.sin(t * 97)) * 0.004 * sev, (Math.sin(t * 73) * 0.004) * sev, (Math.sin(t * 53)) * 0.004 * sev); void dflt;
        shaft.rotation.x = t * 14; (heat.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (sev - 0.3)) * 0.55 * (0.8 + 0.2 * Math.sin(t * 6));
        const col = sev < 0.25 ? 0x2ee59d : sev < 0.6 ? 0xffc15c : 0xff5a4a; (vled.material as THREE.MeshStandardMaterial).emissive.setHex(col); (vled.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.8 + Math.sin(t * 8) * 0.6;
        if (t - lastTick > 0.05) { lastTick = t; tick += 0.35; wave.redraw(); }
        p1.update(t, step >= 1 ? 1 : 0, 0.6);
      },
    };
  },
};
