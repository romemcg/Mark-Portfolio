import * as THREE from "three";
import { box, cyl, sphere, std, glow, glass, screen, packets, makeRobot, makePerson, shade } from "../props";
import { damp, type Rig, type SceneDef, type Live } from "../harness";

export const HOTEL_DUR = [4500, 5500, 6000, 6000, 10800];
const Y = [0, 3.4, 6.8];

type KF = number[][]; // [t, ...values]
function at(kf: KF, t: number): number[] {
  if (t <= kf[0][0]) return kf[0].slice(1);
  for (let i = 1; i < kf.length; i++) if (t <= kf[i][0]) {
    const a = kf[i - 1], b = kf[i]; const u = (t - a[0]) / (b[0] - a[0]); const s = u * u * (3 - 2 * u);
    return a.slice(1).map((v, k) => v + (b[k + 1] - v) * s);
  }
  return kf[kf.length - 1].slice(1);
}
const ROBOT: KF[] = [
  [[0, -1.4, 2.6, 0], [4.5, -1.4, 2.6, 0]],
  [[0, -1.4, 2.6, 0], [1.4, 0.6, 1.4, 0], [2.4, 0.6, 1.4, 0], [4.8, 3.0, 1.4, 0], [5.5, 3.0, 1.4, 0]],
  [[0, 3.0, 1.4, 0], [1.4, 4.7, 1.4, 0], [2.5, 4.7, 1.4, 0], [4.6, 4.7, 1.4, 6.8], [6, 4.7, 1.4, 6.8]],
  [[0, 4.7, 1.4, 6.8], [0.9, 3.0, 1.4, 6.8], [4.2, -2.3, 1.4, 6.8], [6, -2.3, 1.4, 6.8]],
  [[0, -2.3, 1.4, 6.8], [0.8, -2.3, 1.4, 6.8], [3.5, 3.0, 1.4, 6.8], [4.4, 4.7, 1.4, 6.8], [5.0, 4.7, 1.4, 6.8], [6.9, 4.7, 1.4, 0], [7.4, 4.7, 1.4, 0], [10.6, -1.4, 2.6, 0], [10.8, -1.4, 2.6, 0]],
];
const CAR: KF[] = [[[0, 0]], [[0, 0]], [[0, 0], [2.5, 0], [4.6, 6.8], [6, 6.8]], [[0, 6.8], [6, 6.8]], [[0, 6.8], [5.0, 6.8], [6.9, 0], [10.8, 0]]];
const DOOR: KF[] = [[[0, 0]], [[0, 0]], [[0, 0], [0.3, 1], [2.0, 1], [2.5, 0], [4.6, 0], [5.1, 1], [6, 1]], [[0, 1], [1.6, 1], [2.0, 0], [6, 0]], [[0, 0], [3.0, 1], [4.5, 1], [5.0, 0], [6.9, 0], [7.4, 1], [9.0, 1], [9.5, 0], [10.8, 0]]];
const GUEST: KF[] = [[[0, -5.4, 0.6], [4.5, -5.4, 0.6]], [[0, -5.4, 0.6], [5.5, -5.4, 0.6]], [[0, -5.4, 0.6], [6, -5.4, 0.6]], [[0, -5.4, 0.6], [2.5, -5.4, 0.6], [4.6, -3.5, 1.4], [6, -3.5, 1.4]], [[0, -3.5, 1.4], [1.4, -5.4, 0.6], [10.8, -5.4, 0.6]]];

export const hotelScene: SceneDef = {
  cams: [
    { pos: [17, 9.5, 25], look: [-0.5, 4.8, 0], fov: 30 },
    { pos: [8, 4.4, 18], look: [0.6, 1.7, 1.4], fov: 32 },
    { pos: [13, 6.6, 18], look: [4.6, 3.4, 1.4], fov: 34 },
    { pos: [6, 9.4, 18.5], look: [-1.2, 7.4, 1.2], fov: 32 },
    { pos: [18, 8.5, 25], look: [0.5, 4.4, 0], fov: 30 },
  ],
  build(rig: Rig): Live {
    const { scene, sun } = rig;
    sun.position.set(12, 22, 16); sun.target.position.set(0, 4, 0); scene.add(sun.target);
    const root = new THREE.Group(); scene.add(root);
    const plaster = std(0xece6da, 0.9), concrete = std(0xc4c8d0, 0.85), floorStone = std(0xd9d3c7, 0.35, 0.05), carpet = std(0x7c879c, 1), wood = std(0x9a7650, 0.6), dark = std(0x2a2d35, 0.5, 0.3), steel = std(0xaab2c0, 0.35, 0.8);

    // ground plaza with tile pattern
    const tile = screen(512, 512, (g, w, h) => { g.fillStyle = "#e6e9ef"; g.fillRect(0, 0, w, h); g.strokeStyle = "#d3d8e2"; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
    tile.tex.wrapS = tile.tex.wrapT = THREE.RepeatWrapping; tile.tex.repeat.set(10, 10);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: tile.tex, roughness: 0.9 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.31; ground.receiveShadow = true; root.add(ground);
    box(15.2, 0.3, 9.4, std(0xb9bfca, 0.9), -1, -0.46, 0, 0, root);

    // structure
    const X0 = -8, X1 = 6, W = X1 - X0, CX = (X0 + X1) / 2;
    box(W, 10.5, 0.3, plaster, CX, 5.1, -4, 0, root); box(0.3, 10.5, 8, plaster, X0, 5.1, 0, 0, root);
    for (let i = 0; i < 4; i++) { const y = i < 3 ? Y[i] - 0.15 : 10.35; box(W + 0.4, 0.3, 8.3, concrete, CX, y, 0, 0, root); }
    box(W + 0.4, 0.5, 0.16, std(0x9aa2b2, 0.6), CX, 10.65, 4.1, 0, root); box(0.16, 0.5, 8.3, std(0x9aa2b2, 0.6), X1 + 0.2, 10.65, 0, 0, root); box(0.16, 0.5, 8.3, std(0x9aa2b2, 0.6), X0 - 0.2, 10.65, 0, 0, root);
    for (let i = 0; i < 3; i++) {
      const fl = i === 0 ? floorStone : carpet; box(W, 0.04, 8, fl, CX, Y[i] + 0.02, 0, 0, root);
      // ceiling light strips (emissive)
      for (const x of [-2, 1.2]) box(0.2, 0.04, 6.4, glow(0xfff2cf, 1.2), x, Y[i] + 3.12, 0, 0, root);
      if (i > 0) {
        // guest room partition at x=-3.2 with a doorway between z 0.4 and 2.4
        box(0.18, 3.1, 4.4, plaster, -3.2, Y[i] + 1.55, -1.8, 0, root); box(0.18, 3.1, 1.6, plaster, -3.2, Y[i] + 1.55, 3.2, 0, root); box(0.18, 0.7, 2.0, plaster, -3.2, Y[i] + 2.75, 1.4, 0, root);
        // room: bed, nightstand, lamp, AC, sensor, window, curtain
        box(2.0, 0.4, 1.7, std(0x6b5640, 0.7), -6.2, Y[i] + 0.2, -2.9, 0.04, root); box(1.96, 0.26, 1.64, std(0xf4f1ea, 0.95), -6.2, Y[i] + 0.52, -2.9, 0.1, root);
        box(0.12, 1.1, 1.9, std(0x5a4632, 0.7), -7.2, Y[i] + 0.8, -2.9, 0.03, root);
        box(0.4, 0.2, 0.55, std(0xffffff, 0.95), -6.95, Y[i] + 0.76, -3.45, 0.08, root); box(0.4, 0.2, 0.55, std(0xffffff, 0.95), -6.95, Y[i] + 0.76, -2.35, 0.08, root);
        box(0.55, 0.5, 0.55, wood, -6.2, Y[i] + 0.25, -4.0 + 0.45, 0.03, root);
        cyl(0.04, 0.05, 0.4, dark, -6.2, Y[i] + 0.7, -3.55, root); cyl(0.14, 0.2, 0.26, glow(0xffd48a, 0.9), -6.2, Y[i] + 1.0, -3.55, root);
        const ac = box(1.2, 0.3, 0.26, std(0xf6f8fb, 0.35), -5.2, Y[i] + 2.55, -3.78, 0.1, root); void ac;
        box(1.0, 0.025, 0.02, glow(i === 2 ? 0x49e0a0 : 0x7aa7ff, 1.5), -5.2, Y[i] + 2.42, -3.66, 0, root);
        const occ = cyl(0.11, 0.11, 0.05, std(0xf4f6f9, 0.4), -5.0, Y[i] + 3.05, -1.0, root); void occ; cyl(0.07, 0.07, 0.02, glow(i === 2 ? 0x4aa3ff : 0x55607a, 1.6), -5.0, Y[i] + 3.01, -1.0, root);
        const win = box(0.08, 1.7, 2.6, glow(0xcfe6ff, 0.9), -7.82, Y[i] + 1.7, 0.4, 0, root); void win;
        box(0.14, 1.9, 0.1, dark, -7.8, Y[i] + 1.7, -0.95, 0, root); box(0.14, 1.9, 0.1, dark, -7.8, Y[i] + 1.7, 1.75, 0, root);
        box(0.14, 0.12, 2.8, dark, -7.8, Y[i] + 2.62, 0.4, 0, root); box(0.14, 0.12, 2.8, dark, -7.8, Y[i] + 0.78, 0.4, 0, root);
        box(0.12, 2.0, 0.9, std(0xc8b49a, 1), -7.7, Y[i] + 1.7, -0.7, 0.05, root); box(0.12, 2.0, 0.9, std(0xc8b49a, 1), -7.7, Y[i] + 1.7, 1.5, 0.05, root);
        box(1.4, 0.04, 2.4, std(0xb9a98f, 1), -5.2, Y[i] + 0.05, -1.0, 0, root);
        // doors on the back wall of the hall
        for (const x of [-1.2, 0.9, 3.0]) { box(0.92, 2.2, 0.08, std(0xb08a5e, 0.6), x, Y[i] + 1.1, -3.82, 0.02, root); box(0.1, 0.04, 0.06, steel, x + 0.34, Y[i] + 1.05, -3.76, 0, root); }
        const nm = screen(128, 64, (g, w, h) => { g.fillStyle = "#14161c"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8edf8"; g.font = "bold 38px 'Space Grotesk', Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${i === 2 ? 2 : 1}04`, w / 2, h / 2); });
        const nmM = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: nm.tex })); nmM.position.set(-3.1, Y[i] + 2.2, 0.0); nmM.rotation.y = Math.PI / 2; root.add(nmM);
      }
    }
    for (const x of [-8, -3.2, 2.8, 6]) box(0.22, 10.2, 0.22, std(0x8f97a7, 0.5, 0.4), x, 5.1, 4.0, 0.02, root);
    for (const i of [1, 2]) box(4.6, 0.045, 7.7, std(0xb48d62, 0.45), -5.5, Y[i] + 0.045, 0, 0, root);
    // lobby: reception, sofa, plant, cart, dock
    box(2.6, 1.05, 0.9, wood, -5.4, 0.52, -2.4, 0.05, root); box(2.8, 0.06, 1.1, std(0xe9e3d6, 0.2, 0.1), -5.4, 1.08, -2.4, 0.02, root);
    box(2.0, 0.4, 0.8, std(0x4a5d7a, 0.9), -4.5, 0.2, 2.3, 0.12, root); box(2.0, 0.5, 0.2, std(0x4a5d7a, 0.9), -4.5, 0.55, 1.95, 0.08, root);
    cyl(0.28, 0.2, 0.5, std(0xe7e4dd, 0.8), -7.2, 0.25, 3.0, root); sphere(0.5, std(0x3f7a52, 0.9), -7.2, 0.9, 3.0, root);
    const cart = box(0.9, 0.9, 0.6, std(0xc9d1de, 0.4, 0.5), 0.6, 0.45, 2.3, 0.04, root); box(0.8, 0.12, 0.5, std(0xffffff, 0.95), 0.6, 0.97, 2.3, 0.05, root); void cart;
    box(1.0, 0.03, 0.86, std(0x2b2f3a, 0.5), -1.4, 0.04, 2.6, 0.01, root); box(1.0, 0.02, 0.05, glow(0x38e2a0, 1.3), -1.4, 0.065, 2.2, 0, root);
    for (const x of [-1.5, 1.7]) cyl(0.2, 0.2, 0.05, glow(0xfff1cf, 1.4), x, 3.0, 1.0, root);
    // elevator shaft + car
    const sX = 3.4, eX = 5.8, cx = (sX + eX) / 2;
    for (const [x, z] of [[sX, 0.35], [sX, 2.45], [eX, 0.35], [eX, 2.45]]) box(0.14, 10.4, 0.14, steel, x, 5.1, z, 0, root);
    const gp = glass(0xcfe4f5, 0.18); box(0.04, 10.2, 2.1, gp, eX, 5.1, 1.4, 0, root); box(2.4, 10.2, 0.04, gp, cx, 5.1, 2.45, 0, root);
    box(2.4, 0.9, 2.3, std(0xe3e6ec, 0.6), cx, 10.95, 1.4, 0.04, root);
    const car = new THREE.Group(); root.add(car);
    box(2.0, 0.12, 1.8, std(0xcfd4dd, 0.4, 0.3), cx, 0.06, 1.4, 0, car); box(0.06, 3.0, 1.8, std(0xc9ced8, 0.5, 0.2), eX - 0.2, 1.55, 1.4, 0, car);
    box(2.0, 0.1, 1.8, std(0xe3e6ec, 0.5), cx, 3.05, 1.4, 0, car); box(2.0, 0.04, 1.6, glow(0xfff5da, 1.5), cx, 2.98, 1.4, 0, car);
    box(2.0, 2.9, 0.05, glass(0xd2e7f7, 0.14), cx, 1.55, 0.5, 0, car); box(2.0, 2.9, 0.05, glass(0xd2e7f7, 0.14), cx, 1.55, 2.3, 0, car);
    const dA = box(0.05, 2.7, 0.9, std(0xd8dde6, 0.3, 0.6), sX + 0.25, 1.45, 0.95, 0, car), dB = box(0.05, 2.7, 0.9, std(0xd8dde6, 0.3, 0.6), sX + 0.25, 1.45, 1.85, 0, car);
    // roof: chillers, gateway mast
    const chill: THREE.Mesh[] = [];
    for (const x of [-5.5, -2.8]) { box(2.2, 1.1, 1.5, std(0xdfe3ea, 0.5, 0.3), x, 11.2, -1.8, 0.05, root); const f = cyl(0.55, 0.55, 0.05, dark, x, 11.78, -1.8, root); chill.push(f); box(0.9, 0.04, 0.1, steel, x, 11.8, -1.8, 0, root); }
    cyl(0.04, 0.05, 1.8, steel, 1.6, 11.2, -1.0, root); box(0.35, 0.7, 0.08, std(0xf3f5f8, 0.4), 1.6, 11.9, -1.0, 0.03, root); const mast = new THREE.Vector3(1.6, 12.4, -1.0);
    const led = cyl(0.04, 0.04, 0.02, glow(0x4aa3ff, 2), 1.6, 12.27, -0.95, root); void led;
    // trees at the front
    for (const x of [-9.5, 8.6]) { cyl(0.12, 0.16, 1.2, std(0x6b5640, 0.9), x, 0.3, 5.2, root); sphere(0.9, std(0x4f8a5b, 0.9), x, 1.6, 5.2, root); sphere(0.6, std(0x5b9a68, 0.9), x + 0.3, 2.1, 5.3, root); }

    // actors
    const robot = makeRobot(); root.add(robot.group); robot.group.scale.setScalar(1.3);
    const guest = makePerson(0x4b78b5); root.add(guest); guest.scale.setScalar(1.0);
    const phone = box(0.07, 0.12, 0.01, glow(0x9cd0ff, 1.4), 0.2, 1.35, 0.12, 0.01, guest); void phone;
    const parcel = new THREE.Group(); box(0.28, 0.14, 0.22, std(0xf5efe3, 0.8), 0.28, 1.05, 0, 0.02, parcel); box(0.29, 0.03, 0.23, std(0x2e63b8, 0.6), 0.28, 1.0, 0, 0.01, parcel); guest.add(parcel);
    shade(guest);

    // data flows from the rooftop gateway
    const c1 = new THREE.QuadraticBezierCurve3(mast.clone(), new THREE.Vector3(), new THREE.Vector3());
    const c2 = new THREE.QuadraticBezierCurve3(mast.clone(), new THREE.Vector3(), new THREE.Vector3(4.6, 10.7, 1.4));
    const p1 = packets(root, c1, 5, 0x4aa3ff, 0.07), p2 = packets(root, c2, 4, 0x38e2a0, 0.06);
    c2.v1.set(3.1, 12.2, 0.2);

    let step = 0, t0 = 0, now = 0, doorK = 0, carY = 0, yaw = 0;
    const pos = new THREE.Vector3(), prev = new THREE.Vector3(), gp3 = new THREE.Vector3();
    return {
      onStep(s) { step = s; t0 = now; },
      update(t, dt) {
        now = t; const st = Math.min(t - t0, HOTEL_DUR[step] / 1000);
        const r = at(ROBOT[step], st), cy = at(CAR[step], st)[0], d = at(DOOR[step], st)[0], g = at(GUEST[step], st);
        prev.copy(pos); pos.set(r[0], r[2], r[1]);
        if (prev.distanceToSquared(pos) > 1e-7) { const a = Math.atan2(-(pos.z - prev.z), pos.x - prev.x); let da = a - yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); yaw += da * Math.min(1, dt * 7); }
        robot.group.position.set(pos.x, pos.y, pos.z); robot.group.rotation.y = yaw;
        const spin = (pos.distanceTo(prev) / 0.13); robot.wheels.forEach((w) => (w.rotation.y -= spin));
        carY = cy; car.position.y = carY; doorK = damp(doorK, d, 14, dt);
        dA.position.z = 0.95 - doorK * 0.62; dB.position.z = 1.85 + doorK * 0.62;
        guest.position.set(g[0], Y[2], g[1]); guest.rotation.y = step === 3 && st > 3 ? -Math.PI / 2 : step === 0 ? -0.5 : 0;
        const carried = (step === 1 && st > 1.9) || step === 2 || (step === 3 && st < 4.9);
        robot.item.visible = carried; parcel.visible = (step === 3 && st >= 4.9) || (step === 4 && st < 1.2);
        chill.forEach((f) => (f.rotation.y = t * 8));
        // data flows: gateway to guest phone (request), to robot (tasks), to elevator controller
        const tgt = step === 0 ? gp3.set(guest.position.x + 0.2, guest.position.y + 1.4, guest.position.z) : gp3.set(pos.x, pos.y + 1.7, pos.z);
        c1.v2.copy(tgt); c1.v1.set((mast.x + tgt.x) / 2, Math.max(mast.y, tgt.y) + 0.8, (mast.z + tgt.z) / 2);
        p1.update(t, 1, 0.35); p2.update(t, step === 2 || step === 4 ? 1 : 0, 0.3);
        (robot.ring.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + Math.sin(t * 4) * 0.4;
      },
    };
  },
};
