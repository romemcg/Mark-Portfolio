import * as THREE from "three";
import { box, cyl, sphere, std, glow, screen, packets, shade } from "../props";
import { damp, type Rig, type SceneDef, type Live } from "../harness";

export const TWIN_DUR = [5000, 5600, 5600, 5600, 5600];
const N = 14, FH = 3.1;
const EX = [0, 1, 1, 0.45, 0.45];
const TEMP = [0.28, 0.3, 0.34, 0.3, 0.42, 0.36, 0.4, 0.33, 0.46, 0.92, 0.5, 0.38, 0.35, 0.3];
const heat = (v: number) => new THREE.Color().setHSL(0.58 - Math.min(1, v) * 0.58, 0.75, 0.52);

export const twinScene: SceneDef = {
  cams: [
    { pos: [72, 34, 86], look: [0, 25, 0], fov: 32 },
    { pos: [98, 56, 86], look: [0, 42, 0], fov: 32 },
    { pos: [44, 34, 64], look: [0, 36, 0], fov: 30 },
    { pos: [86, 48, 76], look: [0, 38, 0], fov: 32 },
    { pos: [34, 42, 50], look: [2, 40, 4], fov: 32 },
  ],
  sky: ["#eef3fb", "#dfe8f5"],
  build(rig: Rig): Live {
    const { scene, sun, camera } = rig; sun.position.set(20, 34, 18); sun.target.position.set(0, 8, 0); scene.add(sun.target);
    sun.shadow.camera.left = -40; sun.shadow.camera.right = 40; sun.shadow.camera.top = 40; sun.shadow.camera.bottom = -40; sun.shadow.camera.far = 140;
    const root = new THREE.Group(); scene.add(root);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 200), std(0xd9d6cc, 0.95)); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true; root.add(ground);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(240, 70), std(0x6fb3cf, 0.12, 0.1)); water.rotation.x = -Math.PI / 2; water.position.set(0, 0, 66); root.add(water);
    box(70, 0.4, 7, std(0xb48a5c, 0.6), 0, 0.05, 28, 0, root); // boardwalk
    // podium with timber canopy
    box(26, 3.4, 15, std(0xe7e4dc, 0.6), 0, 1.7, 0, 0.35, root);
    box(30, 0.5, 19, std(0xb98b5e, 0.55), 0, 3.85, 1, 0.12, root); for (const x of [-13, -4.5, 4.5, 13]) cyl(0.28, 0.28, 3.6, std(0x8d6a45, 0.6), x, 1.8, 10, root);
    box(24, 2.6, 0.2, new THREE.MeshPhysicalMaterial({ color: 0xa6c9db, roughness: 0.05, transparent: true, opacity: 0.35 }), 0, 1.5, 7.6, 0, root);
    for (const [x, z] of [[-15, 8], [15, 9], [-17, -2], [18, -1], [-9, 14], [9, 14], [22, 9], [-22, 9]] as const) { cyl(0.16, 0.22, 2.4, std(0x6b5640, 0.9), x, 1.2, z, root); sphere(1.5, std(0x4f8a5b, 0.9), x, 3.3, z, root); sphere(1.1, std(0x5fa06b, 0.9), x + 0.7, 4.0, z - 0.3, root); }
    // tower
    const floors: { g: THREE.Group; glass: THREE.MeshPhysicalMaterial; i: number }[] = [];
    const core = new THREE.Group(); root.add(core); box(3.2, N * FH + 4, 3.0, std(0xc9ccd3, 0.8), 0, (N * FH) / 2 + 3.9, -0.3, 0.05, core);
    const risers = [0x2f8fe8, 0xe05252, 0xf2b230].map((c, k) => { const m = glow(c, 0); const r = cyl(0.11, 0.11, N * FH + 3, m, -1.9 + k * 0.5, (N * FH) / 2 + 3.9, 1.6, root); void r; return m; });
    for (let i = 0; i < N; i++) {
      const w = 10.5 + 2.2 * Math.sin((i / (N - 1)) * Math.PI), d = 8.2 + 0.8 * Math.sin((i / (N - 1)) * Math.PI);
      const g = new THREE.Group(); g.rotation.y = i * 0.04; root.add(g);
      box(w, 0.36, d, std(0xece9e2, 0.55), 0, 0, 0, 0.14, g);
      const gm = new THREE.MeshPhysicalMaterial({ color: 0x9cc2d8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.3, emissive: new THREE.Color(0x000000), envMapIntensity: 1.5, depthWrite: false });
      const gl = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, FH - 0.4, d - 0.2), gm); gl.position.y = FH / 2; g.add(gl);
      for (let k = 0; k <= 8; k++) box(0.09, FH - 0.38, 0.12, std(0x3b4350, 0.4, 0.5), -w / 2 + 0.1 + (k * (w - 0.2)) / 8, FH / 2, d / 2 - 0.1, 0, g);
      box(w * 0.55, 0.12, 1.5, std(0xb98b5e, 0.55), i % 2 ? -w * 0.18 : w * 0.18, 0.05, d / 2 + 0.7, 0.04, g); // timber balcony
      box(w * 0.55, 0.9, 0.05, new THREE.MeshPhysicalMaterial({ color: 0xcfe3ee, transparent: true, opacity: 0.35, roughness: 0.05 }), i % 2 ? -w * 0.18 : w * 0.18, 0.55, d / 2 + 1.4, 0, g);
      const puck = cyl(0.14, 0.14, 0.06, glow(0x2ee59d, 0.2), w / 2 - 0.8, FH - 0.5, -d / 2 + 0.8, g); puck.userData.puck = true;
      g.children.forEach((c) => { c.castShadow = true; });
      floors.push({ g, glass: gm, i });
    }
    box(9, 0.5, 7, std(0xe6e3dc, 0.6), 0, 4 + N * FH + 0.1, 0, 0.15, root);
    for (let k = 0; k < 3; k++) box(1.6, 1.2, 1.4, std(0xdfe3ea, 0.5, 0.3), -2.6 + k * 2.6, 4.9 + N * FH, 0.4, 0.06, root);
    box(0.12, 4, 0.12, std(0x8f98a8, 0.4, 0.6), 3, 6.4 + N * FH, -1, 0, root);
    // head-end screen in podium
    let lvl = 0; const cons = screen(256, 160, (c, w, h) => { c.fillStyle = "#0e1424"; c.fillRect(0, 0, w, h); c.fillStyle = "#7fb2ff"; c.font = "bold 15px Arial"; c.fillText("BUILDING OPERATIONS", 12, 22); for (let i = 0; i < 14; i++) { c.fillStyle = i === 9 && lvl > 0.6 ? "#ff5a5a" : "#2d4a7a"; c.fillRect(14 + i * 16, 120 - TEMP[i] * 80 * (0.6 + lvl * 0.4), 11, TEMP[i] * 80 * (0.6 + lvl * 0.4)); } });
    const hm = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.75), new THREE.MeshBasicMaterial({ map: cons.tex, toneMapped: false })); hm.position.set(0, 1.7, 7.45); root.add(hm);
    const curves = [3, 7, 10].map((fi) => new THREE.QuadraticBezierCurve3(new THREE.Vector3(5, 3.6 + FH * fi + 1, -2.5), new THREE.Vector3(9, 2 + FH * fi * 0.5, 4), new THREE.Vector3(2, 2.6, 7.4)));
    const pk = curves.map((c, i) => packets(root, c, 4, i === 1 ? 0x38e2a0 : 0x4aa3ff, 0.14));
    // alert halo + floating card
    const halo = new THREE.Mesh(new THREE.TorusGeometry(8.8, 0.07, 10, 80), glow(0xff4d4d, 2.4)); halo.rotation.x = Math.PI / 2; halo.visible = false; root.add(halo);
    const card = screen(320, 150, (c, w, h) => { c.fillStyle = "rgba(255,255,255,0.96)"; c.beginPath(); c.roundRect(0, 0, w, h, 18); c.fill(); c.fillStyle = "#e5484d"; c.fillRect(0, 0, 9, h); c.fillStyle = "#6b7280"; c.font = "bold 15px Arial"; c.fillText("FLOOR 10  |  ZONE B", 24, 34); c.fillStyle = "#111827"; c.font = "bold 28px 'Space Grotesk', Arial"; c.fillText("Supply air too warm", 24, 78); c.fillStyle = "#6b7280"; c.font = "17px Arial"; c.fillText("Illustrative alert, work order created", 24, 112); });
    const cardM = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 4.5), new THREE.MeshBasicMaterial({ map: card.tex, transparent: true, toneMapped: false })); cardM.visible = false; root.add(cardM);
    shade(root, true, true);
    let step = 0, ex = 0, show = 0, heatK = 0, alertK = 0, sysK = 0;
    return {
      onStep(s) { step = s; },
      update(t, dt) {
        ex = damp(ex, EX[step], 1.6, dt); sysK = damp(sysK, step >= 1 && step <= 2 ? 1 : step >= 3 ? 0.35 : 0, 2, dt); heatK = damp(heatK, step >= 3 ? 1 : 0, 2, dt); alertK = damp(alertK, step >= 3 ? 1 : 0, 3, dt); show = damp(show, step >= 2 ? 1 : 0, 2.5, dt);
        floors.forEach(({ g, glass, i }) => {
          const y = 3.9 + i * FH + i * FH * 0.85 * ex; g.position.y = y;
          const base = new THREE.Color(0x000000), hc = heat(TEMP[i]).multiplyScalar(1.3 * heatK); glass.emissive.copy(base.lerp(hc, 1)); glass.opacity = 0.3 + 0.3 * heatK;
          if (i === 9) { glass.emissive.lerp(new THREE.Color(0xff3030), alertK * (0.5 + 0.35 * Math.sin(t * 5))); }
          const puck = g.children.find((c) => c.userData.puck) as THREE.Mesh; (puck.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + show * (1.6 + Math.sin(t * 4 + i) * 0.7);
        });
        risers.forEach((m) => (m.emissiveIntensity = sysK * 1.6));
        pk.forEach((p, i) => p.update(t, step >= 2 && step <= 3 ? 1 : step === 4 && i === 1 ? 1 : 0, 0.3));
        lvl = damp(lvl, step >= 3 ? 1 : 0.2, 2, dt); if (Math.floor(t * 4) % 2 === 0) cons.redraw();
        const y9 = 3.9 + 9 * FH + 9 * FH * 0.85 * ex; halo.visible = alertK > 0.05; halo.position.set(0, y9 + 1.5, 0); halo.scale.setScalar(1 + Math.sin(t * 4) * 0.03); (halo.material as THREE.MeshStandardMaterial).emissiveIntensity = alertK * 2.4;
        cardM.visible = step >= 3; cardM.position.set(10, y9 + 4.2, 8); cardM.quaternion.copy(camera.quaternion); cardM.scale.setScalar(Math.min(1, alertK * 1.2));
      },
    };
  },
};
