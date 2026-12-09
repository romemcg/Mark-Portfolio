import * as THREE from "three";
import { box, cyl, sphere, std, glow, screen, shade, glbProp } from "../props";
import { damp, type Rig, type SceneDef, type Live } from "../harness";

export const CCC_DUR = [5200, 5200, 5200, 5600, 5200];
const INC = [[0.62, 0.38], [0.35, 0.58], [0.74, 0.66]];

export const cccScene: SceneDef = {
  cams: [
    { pos: [0, 4.2, 16], look: [0, 3, 0], fov: 32 },
    { pos: [3, 3.8, 9], look: [0, 3.4, -4], fov: 34 },
    { pos: [-2, 4.4, 9.5], look: [-1, 3.2, -4], fov: 34 },
    { pos: [4.5, 3.6, 7.5], look: [1.8, 3.1, -4.2], fov: 34 },
    { pos: [-5, 5.5, 12], look: [0, 2.2, -1], fov: 32 },
  ],
  build(rig: Rig): Live {
    const { scene, sun } = rig; sun.intensity = 0.7; sun.position.set(4, 14, 10); sun.target.position.set(0, 2, -2); scene.add(sun.target);
    sun.shadow.camera.left = -14; sun.shadow.camera.right = 14; sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14;
    scene.environmentIntensity = 0.28;
    const root = new THREE.Group(); scene.add(root);
    const floor = std(0x1d2230, 0.35, 0.2); const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), floor); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; root.add(fl);
    box(40, 9, 0.3, std(0x161a25, 0.8), 0, 4.5, -7.5, 0, root); box(0.3, 9, 30, std(0x1a1f2c, 0.8), -14, 4.5, 0, 0, root); box(0.3, 9, 30, std(0x1a1f2c, 0.8), 14, 4.5, 0, 0, root);
    for (let i = -3; i <= 3; i++) box(2.6, 0.06, 18, glow(0xdfe9ff, 1.4), i * 3.2, 7.9, 0, 0, root);
    // video wall: three curved panels (flat segments angled) with live canvas content
    let phase = 0, stepV = 0; const dets = INC.map(() => 0);
    const map = screen(1024, 576, (c, w, h) => {
      c.fillStyle = "#0b1220"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1c2a46"; c.lineWidth = 1; for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = "#2a4272"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(40, 440); c.bezierCurveTo(260, 380, 360, 180, 640, 210); c.bezierCurveTo(820, 230, 900, 150, 990, 80); c.stroke(); c.beginPath(); c.moveTo(200, 560); c.bezierCurveTo(300, 380, 560, 420, 700, 330); c.bezierCurveTo(800, 260, 860, 330, 1000, 300); c.stroke();
      c.fillStyle = "#2f5a45"; c.beginPath(); c.roundRect(120, 90, 190, 110, 20); c.fill(); c.fillStyle = "#1d4a6e"; c.beginPath(); c.roundRect(700, 380, 240, 130, 30); c.fill();
      for (let i = 0; i < 40; i++) { c.fillStyle = "#3b6cc4"; c.globalAlpha = 0.6; const t = (phase * 0.03 + i / 40) % 1; c.beginPath(); c.arc(40 + t * 940, 440 - Math.sin(t * 3.1) * 250 + (i % 3) * 10, 3, 0, 7); c.fill(); } c.globalAlpha = 1;
      INC.forEach(([px, py], i) => { const a = dets[i]; if (a < 0.02) return; const x = px * w, y = py * h; const k = (Math.sin(phase * 0.2 + i) + 1) / 2; c.strokeStyle = stepV >= 2 && i === 0 ? "#ff5a5a" : "#ffb020"; c.lineWidth = 4; c.globalAlpha = a; c.beginPath(); c.arc(x, y, 18 + k * 24, 0, 7); c.stroke(); c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.globalAlpha = 1; });
      if (stepV >= 3) { const u = Math.min(1, (stepV === 3 ? (phase % 120) / 120 : 1)); c.strokeStyle = "#4aa3ff"; c.lineWidth = 6; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(80, 520); c.lineTo(80 + (INC[0][0] * w - 80) * u, 520 + (INC[0][1] * h - 520) * u); c.stroke(); c.setLineDash([]); c.fillStyle = "#4aa3ff"; c.beginPath(); c.arc(80 + (INC[0][0] * w - 80) * u, 520 + (INC[0][1] * h - 520) * u, 11, 0, 7); c.fill(); }
      c.fillStyle = "#7fb2ff"; c.font = "bold 22px Arial"; c.fillText("CITY OPERATIONS MAP", 24, 36);
    });
    const list = screen(512, 576, (c, w, h) => {
      c.fillStyle = "#0e1424"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fb2ff"; c.font = "bold 22px Arial"; c.fillText("INCIDENTS", 24, 38);
      const rows = [["Smoke alarm, tower B", "HIGH", "#ff5a5a"], ["Gate fault, car park", "MED", "#ffb020"], ["Flow anomaly, tunnel", "MED", "#ffb020"]]; const order = stepV >= 2 ? [0, 2, 1] : [1, 0, 2];
      order.forEach((ri, k) => { if (dets[ri] < 0.5) return; const y = 70 + k * 92; c.fillStyle = "#18203a"; c.beginPath(); c.roundRect(18, y, w - 36, 78, 12); c.fill(); c.fillStyle = rows[ri][2]; c.fillRect(18, y, 8, 78); c.fillStyle = "#eaf1ff"; c.font = "bold 22px Arial"; c.fillText(rows[ri][0], 42, y + 34); c.fillStyle = rows[ri][2]; c.font = "bold 17px Arial"; c.fillText(stepV >= 3 && ri === 0 ? "UNIT ASSIGNED" : rows[ri][1], 42, y + 62); });
    });
    const cctv = screen(512, 576, (c, w, h) => {
      c.fillStyle = "#0e1424"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fb2ff"; c.font = "bold 22px Arial"; c.fillText("CAMERAS", 24, 38);
      for (let i = 0; i < 4; i++) { const x = 18 + (i % 2) * 242, y = 60 + Math.floor(i / 2) * 250; const hot = i === 0 && stepV >= 1; c.fillStyle = hot ? "#3a2a2a" : "#1b2234"; c.fillRect(x, y, 232, 236); c.strokeStyle = hot ? "#ff5a5a" : "#2a3350"; c.lineWidth = hot ? 5 : 2; c.strokeRect(x, y, 232, 236); c.fillStyle = hot ? "#7d4a4a" : "#2c3550"; for (let k = 0; k < 4; k++) c.fillRect(x + 22 + k * 50 + ((phase * 0.8 + i * 30) % 40), y + 120 + (k % 2) * 30, 28, 60); if (hot) { c.fillStyle = "#ff8a3a"; c.beginPath(); c.arc(x + 116, y + 90, 32 + (phase % 20), 0, 7); c.globalAlpha = 0.5; c.fill(); c.globalAlpha = 1; } c.fillStyle = "#cfe0ff"; c.font = "14px Arial"; c.fillText("CAM " + (i + 1), x + 10, y + 22); }
    });
    const mk = (s: ReturnType<typeof screen>, w: number, h: number, x: number, ry: number) => { const g = new THREE.Group(); g.position.set(x, 3.8, -7.2); g.rotation.y = ry; root.add(g); box(w + 0.18, h + 0.18, 0.12, std(0x0a0c12, 0.4, 0.5), 0, 0, -0.04, 0.04, g); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); m.position.z = 0.03; g.add(m); };
    mk(cctv, 3.4, 3.83, -5.9, 0.3); mk(map, 8.2, 4.6, 0, 0); mk(list, 3.4, 3.83, 5.9, -0.3);
    // operator desks with chairs and monitors
    const mons: { s: ReturnType<typeof screen> }[] = [];
    for (let row = 0; row < 2; row++) for (let k = 0; k < 3; k++) {
      const x = -6 + k * 6, z = 0 + row * 4.4; const gd = new THREE.Group(); gd.position.set(x, 0, z); root.add(gd);
      box(4.2, 0.08, 1.5, std(0xe8eaee, 0.4), 0, 0.78, 0, 0.03, gd); box(0.1, 0.76, 1.3, std(0x2a2e38, 0.5, 0.4), -2, 0.38, 0, 0, gd); box(0.1, 0.76, 1.3, std(0x2a2e38, 0.5, 0.4), 2, 0.38, 0, 0, gd);
      for (const mx of [-1.2, 0, 1.2]) { const sc = screen(256, 160, (c, w, h) => { c.fillStyle = "#101828"; c.fillRect(0, 0, w, h); c.fillStyle = "#3b6cc4"; for (let i = 0; i < 6; i++) c.fillRect(14, 16 + i * 22, 40 + ((i * 53 + mx * 30 + row * 20) % 180), 10); }); mons.push({ s: sc }); const mm = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.62), new THREE.MeshBasicMaterial({ map: sc.tex, toneMapped: false })); mm.position.set(mx, 1.4, -0.35); mm.rotation.x = -0.08; gd.add(mm); box(1.06, 0.68, 0.05, std(0x0e0f14, 0.4), mx, 1.4, -0.39, 0.02, gd); box(0.06, 0.5, 0.06, std(0x30343e, 0.4, 0.6), mx, 1.05, -0.4, 0, gd); }
      const ch = glbProp("models/SheenChair.glb", 0.95, { bounds: [-0.414, 0, -0.277, 0.413, 0.686, 0.294] }); ch.position.set(0.3 * (k - 1), 0, 1.7); ch.rotation.y = Math.PI; gd.add(ch);
    }
    shade(root, true, true);
    let step = 0, t0 = 0, now = 0, f = 0;
    return {
      onStep(s) { step = s; stepV = s; t0 = now; },
      update(t, dt) {
        now = t; void t0; phase += dt * 60; f++;
        INC.forEach((_, i) => { const want = i === 0 ? (step >= 0 ? (step === 0 ? Math.min(1, (t - t0) / 3) : 1) : 0) : step >= 1 ? 1 : step === 0 && (t - t0) > 2.2 && i === 1 ? 1 : 0; dets[i] = damp(dets[i], want, 3, dt); });
        if (f % 3 === 0) { map.redraw(); list.redraw(); cctv.redraw(); }
        if (f % 20 === 0) mons.forEach((m) => m.s.redraw());
      },
    };
  },
};
void sphere; void cyl;
