import * as THREE from "three";
import { box, cyl, sphere, std, glow, screen, emissiveScreen, packets, shade } from "../props";
import { damp, type Rig, type SceneDef, type Live } from "../harness";

export const WW_DUR = [4800, 5200, 5200, 5600, 5200];

export const wastewaterScene: SceneDef = {
  cams: [
    { pos: [17, 8, 27], look: [3, -3.4, 0], fov: 30 },
    { pos: [10, -1.0, 15], look: [1, -4.6, 0], fov: 32 },
    { pos: [14, 6, 24], look: [1, -3.4, 0.4], fov: 32 },
    { pos: [10.5, -1.6, 14], look: [7.6, -4.6, 0], fov: 32 },
    { pos: [19, 8, 27], look: [8, -3.6, 0], fov: 31 },
  ],
  build(rig: Rig): Live {
    const { scene, sun } = rig; sun.position.set(12, 22, 16); sun.target.position.set(0, -3, 0); scene.add(sun.target);
    const root = new THREE.Group(); scene.add(root);
    rig.renderer.localClippingEnabled = true;
    const cut = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
    const TL = 34, R = 2.1, ty = -5.2;
    // earth block with a half-pipe void, cut face toward the camera
    const sh = new THREE.Shape(); const Rr = R + 0.12;
    sh.moveTo(-9, 0); sh.lineTo(0, 0); sh.lineTo(0, ty + Rr); sh.absarc(0, ty, Rr, Math.PI / 2, -Math.PI / 2, false); sh.lineTo(0, -9.8); sh.lineTo(-9, -9.8); sh.lineTo(-9, 0);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 36, bevelEnabled: false, curveSegments: 40 });
    const pos = eg.attributes.position, uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { uv[i * 2] = 0.5; uv[i * 2 + 1] = (pos.getY(i) + 9.8) / 9.8; }
    eg.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const strata = screen(8, 256, (g, w, h) => { const bands: [number, string][] = [[0.0, "#6f6a66"], [0.24, "#8a7a68"], [0.58, "#9d8465"], [0.82, "#b59a74"], [0.985, "#5f9a62"]]; for (let i = 0; i < bands.length; i++) { const y0 = bands[i][0] * h, y1 = (bands[i + 1]?.[0] ?? 1) * h; g.fillStyle = bands[i][1]; g.fillRect(0, h - y1, w, y1 - y0 + 1); } });
    strata.tex.magFilter = THREE.NearestFilter;
    const earth = new THREE.Mesh(eg, new THREE.MeshStandardMaterial({ map: strata.tex, roughness: 1 })); earth.rotation.y = -Math.PI / 2; earth.position.x = 16; earth.castShadow = true; earth.receiveShadow = true; root.add(earth);
    box(36, 0.05, 2.2, std(0x40454f, 0.95), -2, 0.04, -1.5, 0, root); for (let x = -19; x < 15; x += 3) box(1.4, 0.02, 0.12, std(0xf2f4f6, 0.7), x, 0.08, -1.5, 0, root);
    for (const [x, w, h] of [[-13, 3, 5], [-9, 2.6, 8], [-4.8, 3.4, 4], [4, 3, 6.5], [8.5, 3.2, 9.5], [12.6, 2.4, 4.2]]) box(w, h, 3, std(0xe9ecf1, 0.55), x, h / 2, -5.4, 0.05, root);
    for (const [x, z] of [[-6.5, -3], [0.4, -3.2], [14.6, -2.6]]) { cyl(0.1, 0.14, 0.9, std(0x6b5640, 0.9), x, 0.6, z, root); sphere(0.8, std(0x4f8a5b, 0.9), x, 1.5, z, root); }
    // tunnel: ring segments carved visually as a cut-open tube + water
    const seg: THREE.Mesh[] = []; const segMats: THREE.MeshStandardMaterial[] = [];
    const nSeg = 17;
    for (let i = 0; i < nSeg; i++) { const m = std(0xc5c8cf, 0.8, 0.05, { side: THREE.DoubleSide, clippingPlanes: [cut] }); segMats.push(m); const geo = new THREE.CylinderGeometry(R, R, TL / nSeg - 0.04, 40, 1, true); const me = new THREE.Mesh(geo, m); me.rotation.z = Math.PI / 2; me.position.set(-TL / 2 + (i + 0.5) * (TL / nSeg) - 2, ty, 0); me.castShadow = true; me.receiveShadow = true; root.add(me); seg.push(me); }
    // cut-open: remove front quarter via rotation of arc; we rotate cylinders so the open arc faces +z
    const water = new THREE.Mesh(new THREE.BoxGeometry(TL - 0.1, 0.9, R * 1.5), std(0x4aa8c8, 0.1, 0.1, { transparent: true, opacity: 0.8, clippingPlanes: [cut] })); water.position.set(-2, ty - R + 0.5, 0); root.add(water);
    const flowTex = screen(256, 64, (g, w, h) => { g.fillStyle = "#3f9bbd"; g.fillRect(0, 0, w, h); g.strokeStyle = "#a9e4f4"; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 36, 10 + (i % 3) * 18); g.quadraticCurveTo(i * 36 + 12, 4 + (i % 3) * 18, i * 36 + 28, 10 + (i % 3) * 18); g.stroke(); } });
    flowTex.tex.wrapS = flowTex.tex.wrapT = THREE.RepeatWrapping; flowTex.tex.repeat.set(10, 1);
    const surf = new THREE.Mesh(new THREE.PlaneGeometry(TL - 0.1, R * 1.5), new THREE.MeshStandardMaterial({ map: flowTex.tex, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.92, clippingPlanes: [cut] })); surf.rotation.x = -Math.PI / 2; surf.position.set(-2, ty - R + 0.96, 0); root.add(surf);
    
    // pumping station at the end of the tunnel (open cutaway)
    box(7, 0.4, 4, std(0xb3b8c2, 0.9), 19.5, -9.6, -2, 0, root); box(0.3, 9, 4, std(0xb9bec8, 0.85), 23, -5.2, -2, 0, root); box(7, 9, 0.3, std(0xb9bec8, 0.85), 19.5, -5.2, -4, 0, root); box(0.3, 3.6, 4, std(0xb9bec8, 0.85), 16, -2.8, -2, 0, root);
    const pump1 = cyl(0.55, 0.55, 1.6, std(0x1c5fc1, 0.4, 0.5), 18.4, -8.5, -1.4, root); const pump2 = cyl(0.55, 0.55, 1.6, std(0x1c5fc1, 0.4, 0.5), 20.8, -8.5, -1.4, root);
    for (const x of [18.4, 20.8]) { cyl(0.16, 0.16, 6, std(0x7d8696, 0.35, 0.7), x, -4.7, -1.4, root); }
    const hp = cyl(0.16, 0.16, 4.8, std(0x7d8696, 0.35, 0.7), 19.6, -2.5, -1.4, root); hp.rotation.z = Math.PI / 2;
    box(5, 0.12, 4, std(0x9aa1ad, 0.9), 19.5, -1.0, -2, 0, root); box(4.6, 2.4, 3.6, std(0xe3e6ec, 0.5, 0.2), 19.5, 0.2, -2, 0.05, root); box(4.8, 0.14, 3.8, std(0x2d6cdf, 0.5), 19.5, 1.5, -2, 0, root);
    // sensors on the tunnel crown and walls
    const sens: { m: THREE.MeshStandardMaterial; x: number }[] = [];
    for (let i = 0; i < 6; i++) { const x = -15 + i * 5.6; const base = box(0.3, 0.2, 0.3, std(0xf3f5f8, 0.35), x, ty + R - 0.15, 0, 0.04, root); void base; const m = glow(0x2ee59d, 2.0); cyl(0.07, 0.07, 0.05, m, x, ty + R - 0.3, 0, root); sens.push({ m, x }); cyl(0.02, 0.02, 0.7, std(0x40454f, 0.5), x, ty + R + 0.2, 0, root); }
    const fibre = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(-TL / 2 - 2, ty + 0.2, -R + 0.05), new THREE.Vector3(TL / 2 - 2, ty + 0.2, -R + 0.05)), 2, 0.05, 8), glow(0xffb35c, 1.5)); root.add(fibre);
    // digital twin hologram layer: translucent tinted slabs above ground showing segment health
    const twinMats: THREE.MeshBasicMaterial[] = [];
    for (let i = 0; i < nSeg; i++) { const m = new THREE.MeshBasicMaterial({ color: 0x4aa3ff, transparent: true, opacity: 0, depthWrite: false }); twinMats.push(m); const b = new THREE.Mesh(new THREE.BoxGeometry(TL / nSeg - 0.12, 0.28, 3.2), m); b.position.set(-TL / 2 + (i + 0.5) * (TL / nSeg) - 2, 3.6, 1.0); root.add(b); }
    const spine = new THREE.Mesh(new THREE.BoxGeometry(TL, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: 0x4aa3ff, transparent: true, opacity: 0, depthWrite: false })); spine.position.set(-2, 3.6, 2.7); root.add(spine);
    // data from sensors to a surface kiosk to the twin
    const c1 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(7.6, ty + R - 0.3, 0), new THREE.Vector3(8.2, 0.5, 0.4), new THREE.Vector3(8.4, 3.4, 1.0)); const p1 = packets(root, c1, 5, 0x7cc0ff, 0.09);
    const c2 = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-3.8, ty + R - 0.3, 0), new THREE.Vector3(-4.2, 0.5, 0.4), new THREE.Vector3(-3.6, 3.4, 1.0)); const p2 = packets(root, c2, 5, 0x38e2a0, 0.09);
    const alarm = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 18), new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0, depthWrite: false })); alarm.position.set(7.6, ty - 0.3, 0); root.add(alarm);
    const tag = screen(256, 96, (g, w, h) => { g.fillStyle = "#0e1320"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffb35c"; g.font = "bold 20px Arial"; g.fillText("SEGMENT 11", 14, 30); g.fillStyle = "#e8f0ff"; g.font = "bold 26px 'Space Grotesk', Arial"; g.fillText("Level rising", 14, 66); });
    const tagM = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.83), emissiveScreen(tag.tex, 1)); tagM.position.set(7.6, 5.6, 1.2); root.add(tagM); tagM.visible = false;
    shade(root, true, true);
    let step = 0, t0 = 0, now = 0, twin = 0, bad = 0, high = 0;
    return {
      onStep(s) { step = s; t0 = now; },
      update(t, dt) {
        void t0; now = t; flowTex.tex.offset.x = -t * 0.06;
        twin = damp(twin, step >= 2 ? 0.45 : 0, 2.5, dt); bad = damp(bad, step >= 3 ? 1 : 0, 2.2, dt); high = damp(high, step === 3 ? 1 : step === 4 ? 0.3 : 0, 1.6, dt);
        twinMats.forEach((m, i) => { m.opacity = twin; const near = Math.max(0, 1 - Math.abs(i - 11.5) / 2.2) * bad; m.color.setRGB(0.29 + near * 0.7, 0.64 - near * 0.3, 1 - near * 0.9); });
        (spine.material as THREE.MeshBasicMaterial).opacity = twin;
        water.scale.y = 1 + high * 0.6 * 0.0; water.position.y = ty - R + 0.5 + high * 0.35; surf.position.y = ty - R + 0.96 + high * 0.35;
        sens.forEach((s2, i) => { const hot = i === 4 && step >= 3; s2.m.emissive.setHex(hot ? 0xff5a4a : 0x2ee59d); s2.m.emissiveIntensity = (step >= 1 ? 1.6 : 0.5) + Math.sin(t * 3 + i) * 0.4; });
        (alarm.material as THREE.MeshBasicMaterial).opacity = bad * 0.18 * (0.7 + 0.3 * Math.sin(t * 5)); tagM.visible = step >= 3; tagM.position.y = 5.6 + Math.sin(t * 2) * 0.08;
        pump1.rotation.y = pump2.rotation.y = t * (step === 4 ? 10 : 3);
        p1.update(t, step >= 1 ? 1 : 0, 0.4); p2.update(t, step >= 1 ? 1 : 0, 0.4);
      },
    };
  },
};
