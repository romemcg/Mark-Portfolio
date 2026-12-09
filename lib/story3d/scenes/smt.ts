import * as THREE from "three";
import { box, cyl, sphere, std, glow, screen, packets, shade, makePerson } from "../props";
import { damp, type Rig, type SceneDef, type Live } from "../harness";

export const SMT_DUR = [5200, 5400, 5400, 5600, 6000];
const L = 30, NB = 10, X_PRINT = -9, X_PLACE = -3, X_REFLOW = 4.5, X_AOI = 11.2, BAD = 3;

export const smtScene: SceneDef = {
  cams: [
    { pos: [6, 13, 30], look: [1, 1.2, 0], fov: 34 },
    { pos: [-6, 5.5, 8.5], look: [-5.5, 1.5, 0], fov: 32 },
    { pos: [9, 5, 9], look: [4.5, 1.6, 0], fov: 32 },
    { pos: [16.5, 6, 8], look: [11, 1.5, 0], fov: 32 },
    { pos: [3, 8, 18], look: [2, 3.2, -3], fov: 34 },
  ],
  build(rig: Rig): Live {
    const { scene, sun } = rig; sun.intensity = 1.5; sun.position.set(8, 22, 14); sun.target.position.set(0, 0, 0); scene.add(sun.target);
    sun.shadow.camera.left = -24; sun.shadow.camera.right = 24; sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18; scene.environmentIntensity = 0.55;
    const root = new THREE.Group(); scene.add(root);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), std(0xc4c8cf, 0.55, 0.05)); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; root.add(fl);
    for (const z of [-5.2, 5.6]) box(60, 0.01, 0.2, std(0xf2c230, 0.6), 0, 0.006, z, 0, root);
    box(60, 9, 0.3, std(0xe4e7ec, 0.8), 0, 4.5, -8, 0, root);
    for (let i = -8; i <= 8; i++) box(0.1, 9, 0.12, std(0xb8bdc8, 0.7), i * 3.6, 4.5, -7.8, 0, root);
    // conveyor
    box(L + 3, 0.18, 1.5, std(0x2c3039, 0.5, 0.5), 0, 0.82, 0, 0, root); box(L + 3, 0.05, 1.1, std(0x161a20, 0.9), 0, 0.93, 0, 0, root);
    for (let x = -14; x <= 14; x += 4.5) { box(0.18, 0.8, 1.4, std(0x9aa1ad, 0.4, 0.6), x, 0.4, 0, 0, root); }
    // stations
    const shell = std(0xf1f3f6, 0.35, 0.1), dk = std(0x23262e, 0.5, 0.3), blue = std(0x2e63b8, 0.4, 0.2);
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0xcfe2f2, roughness: 0.05, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false });
    // printer
    box(3.6, 1.7, 2.6, shell, X_PRINT, 1.7, -0.1, 0.08, root); box(3.65, 0.5, 2.65, blue, X_PRINT, 0.65, -0.1, 0.05, root); box(3.0, 0.9, 0.06, glassM, X_PRINT, 2.0, 1.25, 0, root); box(3.2, 0.12, 2.4, dk, X_PRINT, 2.6, -0.1, 0.04, root);
    // pick and place gantry
    box(5.6, 0.5, 3.0, shell, X_PLACE, 3.2, -0.1, 0.08, root); box(5.6, 1.6, 0.4, shell, X_PLACE, 1.6, -1.35, 0.06, root); box(5.6, 1.6, 0.4, shell, X_PLACE, 1.6, 1.15, 0.06, root);
    box(5.4, 0.6, 3.0, blue, X_PLACE, 0.3, -0.1, 0.05, root); box(5.0, 0.12, 0.2, dk, X_PLACE, 2.7, -0.1, 0.02, root);
    const head = new THREE.Group(); head.position.set(X_PLACE, 2.3, 0); root.add(head); box(0.6, 0.5, 0.6, std(0xe4e8ee, 0.3, 0.4), 0, 0, 0, 0.06, head); cyl(0.05, 0.05, 0.4, std(0x9aa1ad, 0.3, 0.8), 0, -0.4, 0, head); const lamp = glow(0x6ee7ff, 1.6); box(0.5, 0.04, 0.5, lamp, 0, -0.22, 0, 0, head);
    for (const x of [-1.9, 1.9]) box(0.5, 0.45, 0.8, std(0xc7ccd6, 0.5, 0.3), X_PLACE + x, 2.6, 1.1, 0.05, root);
    // reflow oven: cutaway box with glowing chambers
    const ov = new THREE.Group(); root.add(ov); box(8.6, 1.5, 2.8, shell, X_REFLOW, 1.55, -0.1, 0.1, ov); box(8.8, 0.5, 2.9, dk, X_REFLOW, 0.65, -0.1, 0.05, ov);
    const zones: THREE.Mesh[] = []; for (let i = 0; i < 6; i++) zones.push(box(1.2, 0.05, 2.2, glow(0xff7a3a, 0.2), X_REFLOW - 3.4 + i * 1.36, 2.32, -0.1, 0.01, ov));
    box(8.0, 0.1, 2.5, new THREE.MeshPhysicalMaterial({ color: 0x1b1f28, transparent: true, opacity: 0.4 }), X_REFLOW, 2.42, -0.1, 0, ov);
    const glowLight = new THREE.PointLight(0xff7a3a, 0, 9); glowLight.position.set(X_REFLOW, 2.4, 0); root.add(glowLight);
    // AOI arch
    box(0.5, 2.6, 0.5, shell, X_AOI - 1.0, 1.9, 1.2, 0.06, root); box(0.5, 2.6, 0.5, shell, X_AOI - 1.0, 1.9, -1.3, 0.06, root); box(0.6, 0.7, 3.2, shell, X_AOI - 1.0, 3.35, -0.05, 0.08, root);
    const cam = cyl(0.25, 0.3, 0.6, dk, X_AOI - 1.0, 2.8, -0.05, root); void cam; const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.5), new THREE.MeshBasicMaterial({ color: 0x4af0ff, transparent: true, opacity: 0.0, toneMapped: false, side: THREE.DoubleSide })); beam.rotation.x = Math.PI / 2; beam.position.set(X_AOI - 1.0, 1.0, -0.05); root.add(beam);
    // reject bin + operator
    box(1.6, 0.6, 1.2, std(0xd94f4f, 0.5), X_AOI + 3.3, 0.35, 2.4, 0.06, root); box(1.6, 0.1, 1.4, std(0x2a2d35, 0.5), X_AOI + 3.3, 0.7, 2.4, 0.03, root);
    const person = makePerson(0x2d4f8a); person.position.set(X_AOI + 1.2, 0, 3.4); person.rotation.y = -2.2; root.add(person);
    // signal towers, HMI panels, material reels
    const towers = [X_PRINT, X_PLACE + 2.4, X_REFLOW - 3.6, X_AOI - 1.0].map((x, i) => { cyl(0.04, 0.04, 0.5, dk, x, 3.15 + (i === 3 ? 0.9 : 0), -1.2, root); const lights = [0xff4d4d, 0xffc233, 0x38e2a0].map((c, k) => cyl(0.1, 0.1, 0.14, glow(c, 0.15), x, 3.5 + (i === 3 ? 0.9 : 0) + k * 0.16, -1.2, root)); return lights; });
    for (const [x, rz] of [[X_PRINT, 1.4], [X_PLACE, 1.45], [X_AOI - 3, 1.2]] as const) { box(0.9, 0.6, 0.06, dk, x, 1.7, rz + 0.3, 0.02, root); box(0.8, 0.5, 0.02, glow(0x4aa3ff, 0.8), x, 1.7, rz + 0.34, 0, root); }
    for (let i = 0; i < 5; i++) { const r = cyl(0.45, 0.45, 0.14, std(0x2a2e38, 0.5, 0.2), X_PLACE - 3.4 + i * 0.7, 1.6, -2.6, root); r.rotation.x = Math.PI / 2; cyl(0.15, 0.15, 0.16, std(0xd8b54a, 0.4, 0.7), X_PLACE - 3.4 + i * 0.7, 1.6, -2.6, root).rotation.x = Math.PI / 2; }
    box(4.2, 0.12, 1.1, std(0x6a707c, 0.5, 0.4), X_PLACE - 1.6, 1.0, -2.6, 0, root); box(4.2, 1.0, 0.08, std(0x6a707c, 0.5, 0.4), X_PLACE - 1.6, 1.5, -3.1, 0, root);
    // boards
    const pcbM = std(0x1f6b3a, 0.45, 0.1), padM = std(0xc8ccd2, 0.4, 0.8), chipM = std(0x15171c, 0.5, 0.2), goldM = std(0xd8b54a, 0.3, 0.9), pasteM = std(0x9aa0a8, 0.5, 0.6);
    const boards = Array.from({ length: NB }, (_, i) => {
      const g = new THREE.Group(); root.add(g); box(1.15, 0.07, 0.9, pcbM, 0, 0, 0, 0.02, g);
      const paste = new THREE.Group(); for (let k = 0; k < 12; k++) box(0.1, 0.012, 0.08, pasteM, -0.42 + (k % 6) * 0.17, 0.045, -0.22 + Math.floor(k / 6) * 0.44, 0, paste); g.add(paste);
      const chips = new THREE.Group(); for (let k = 0; k < 12; k++) { const w = 0.08 + (k % 3) * 0.05; box(w, 0.05, 0.1 + (k % 2) * 0.06, chipM, -0.42 + (k % 6) * 0.17, 0.075, -0.22 + Math.floor(k / 6) * 0.44, 0.01, chips); } box(0.34, 0.06, 0.34, chipM, 0, 0.08, 0, 0.02, chips); g.add(chips);
      const fin = new THREE.Group(); for (let k = 0; k < 8; k++) box(0.06, 0.015, 0.05, goldM, -0.45 + k * 0.13, 0.05, 0.38, 0, fin); g.add(fin);
      const mark = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 28), new THREE.MeshBasicMaterial({ color: 0xff4d4d, toneMapped: false, side: THREE.DoubleSide })); mark.rotation.x = -Math.PI / 2; mark.position.y = 0.2; mark.visible = false; g.add(mark);
      void padM; return { g, paste, chips, fin, mark, bad: i === BAD };
    });
    // dashboard on the wall
    let stepV = 0; const dash = screen(768, 432, (c, w, h) => {
      c.fillStyle = "#0e1424"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fb2ff"; c.font = "bold 24px Arial"; c.fillText("LINE QUALITY, ILLUSTRATIVE", 28, 44);
      const bars = [["Solder paste volume", 0.9], ["Component offset", 0.45], ["Insufficient solder", 0.32], ["Tombstone", 0.18], ["Bridge", 0.12]]; bars.forEach(([n, v], i) => { const y = 84 + i * 62; c.fillStyle = "#18203a"; c.fillRect(28, y, w - 56, 44); c.fillStyle = i === 0 && stepV >= 4 ? "#ff5a5a" : "#3b6cc4"; c.fillRect(28, y, (w - 56) * (v as number), 44); c.fillStyle = "#eaf1ff"; c.font = "bold 20px Arial"; c.fillText(n as string, 40, y + 29); });
      if (stepV >= 4) { c.fillStyle = "#38e2a0"; c.font = "bold 22px Arial"; c.fillText("Root cause: stencil print. Action: clean and adjust.", 28, 410); }
    });
    const dm = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.06), new THREE.MeshBasicMaterial({ map: dash.tex, toneMapped: false })); dm.position.set(2, 5.2, -7.7); root.add(dm); box(9.3, 5.3, 0.1, dk, 2, 5.2, -7.8, 0.05, root);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.07, 10, 60), glow(0xff4d4d, 2.2)); ring.rotation.x = Math.PI / 2; ring.position.set(X_PRINT, 3.2, -0.1); ring.visible = false; root.add(ring);
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(X_AOI - 1, 3.8, 0), new THREE.Vector3(8, 8, -3), new THREE.Vector3(2, 7.6, -7.4)); const pk = packets(root, curve, 5, 0x4af0ff, 0.13);
    shade(root, true, true);
    let step = 0, reflowK = 0, aoiK = 0, ptr = 0, ringK = 0, speed = 1;
    return {
      onStep(s) { step = s; stepV = s; dash.redraw(); },
      update(t, dt) {
        speed = damp(speed, step === 4 ? 0.5 : 1, 1.5, dt); ptr += dt * 1.15 * speed;
        reflowK = damp(reflowK, step === 2 ? 1 : 0.35, 2, dt); aoiK = damp(aoiK, step >= 3 ? 1 : 0.2, 2, dt); ringK = damp(ringK, step === 4 ? 1 : 0, 3, dt);
        boards.forEach((b, i) => {
          const u = ((ptr + (i * L) / NB) % L); const x = u - L / 2 + 1; b.g.position.set(x, 1.0, 0);
          b.paste.visible = x > X_PRINT - 0.5 && x < X_PLACE - 0.4; b.chips.visible = x > X_PLACE + 0.2; b.fin.visible = x > X_REFLOW + 4.2;
          const hot = x > X_REFLOW - 3.8 && x < X_REFLOW + 3.8; (b.g.children[0] as THREE.Mesh).material = hot ? glowMat : pcbM;
          const flagged = b.bad && x > X_AOI - 1.0; b.mark.visible = flagged && step >= 3; if (flagged && x > X_AOI + 1.6) b.g.position.z = Math.min(2.4, (x - X_AOI - 1.6) * 1.0); if (flagged && x > X_AOI + 3.2) b.g.position.y = Math.max(0.78, 1.0 - (x - X_AOI - 3.2) * 0.2);
          if (b.bad && x > X_AOI + 4.2) b.g.visible = false; else b.g.visible = true;
        });
        const bx = boards.map((b) => b.g.position.x).filter((x) => Math.abs(x - X_PLACE) < 2.6).reduce((a, b2) => (Math.abs(b2 - X_PLACE) < Math.abs(a - X_PLACE) ? b2 : a), X_PLACE);
        head.position.x = X_PLACE + (bx - X_PLACE) * 0.6 + Math.sin(t * 5) * 0.8; head.position.z = Math.cos(t * 7) * 0.5; head.position.y = 2.15 + Math.abs(Math.sin(t * 10)) * 0.25;
        towers.forEach((ls, i) => ls.forEach((m, k) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = k === 2 ? 1.6 : k === 0 && step === 3 && i === 3 && Math.sin(t * 6) > 0 ? 1.8 : 0.1)));
        zones.forEach((z, i) => ((z.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + reflowK * (0.9 + i * 0.35)));
        glowLight.intensity = reflowK * 14;
        beam.position.z = Math.sin(t * 3) * 0.55; (beam.material as THREE.MeshBasicMaterial).opacity = aoiK * 0.85;
        ring.visible = ringK > 0.05; ring.scale.setScalar(1 + Math.sin(t * 4) * 0.04); (ring.material as THREE.MeshStandardMaterial).emissiveIntensity = ringK * 2.4;
        pk.update(t, step >= 3 ? 1 : 0, 0.3); if (Math.floor(t * 2) % 2 === 0) dash.redraw();
      },
    };
  },
};
const glowMat = std(0xb8b8a8, 0.3, 0.3, { emissive: new THREE.Color(0xff6a2a), emissiveIntensity: 0.55 });
void sphere;
