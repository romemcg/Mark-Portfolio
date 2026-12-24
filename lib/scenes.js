// Animated 3D scenes, one per piece of work. THREE is passed in so the live page and the still renderer share this file.
export const sceneNames = ["samsung", "disruptx", "aldar", "terminus", "marketplace", "hospitality", "residential", "infratwin", "crowd", "northmark"];
const BLUE = 0x2f6fe0, SKY = 0x7fb2ff, NAVY = 0x16294f, WHITE = 0xf4f7ff, GREY = 0xb8c6e0, DARK = 0x0a1530, GREEN = 0x34d399, AMBER = 0xfbbf24, CYAN = 0x67e8f9;

export function buildScene(THREE, kind, opts = {}) {
  const root = new THREE.Group(), anim = [];
  const mats = new Map();
  const mat = (color, o = {}) => { const k = color + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.08, ...o })); return mats.get(k); };
  const glow = (color) => mat(color, { emissive: color, emissiveIntensity: 0.85 });
  const add = (mesh, x = 0, y = 0, z = 0, to = root) => { mesh.position.set(x, y, z); if (mesh.isMesh) { mesh.castShadow = true; mesh.receiveShadow = true; } to.add(mesh); return mesh; };
  const group = (x = 0, y = 0, z = 0, to = root) => add(new THREE.Group(), x, y, z, to);
  // a box with rounded edges
  const box = (w, h, d, color, r = 0.08, m) => {
    r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
    const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r;
    s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(d - 2 * r) / 2);
    return new THREE.Mesh(g, m ?? mat(color));
  };
  const cyl = (rt, rb, h, color, seg = 40, m) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m ?? mat(color));
  const ball = (r, color, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), m ?? mat(color));
  const ring = (r, tube, color) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 64), glow(color)); m.rotation.x = -Math.PI / 2; return m; };
  const tube = (pts, r, color, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 48, r, 10), m ?? mat(color));
  // flat picture drawn on a canvas: screens and labels
  const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const label = (text, x, y, z, s = 1, to = root) => {
    const font = '700 44px "DM Sans", "Segoe UI", sans-serif', probe = document.createElement("canvas").getContext("2d"); probe.font = font;
    const w = Math.ceil(probe.measureText(text).width) + 56;
    const t = canvas(w, 84, (g) => { g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(2, 2, w - 4, 80, 40); g.fill(); g.strokeStyle = "#2f6fe0"; g.lineWidth = 4; g.stroke(); g.fillStyle = "#0b1a3a"; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, 45); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
    sp.scale.set((w / 225) * s, (84 / 225) * s, 1); sp.renderOrder = 10; return add(sp, x, y, z, to);
  };
  const screen = (w, h, draw, pw = 640, ph = 360) => {
    const g = new THREE.Group(); g.add(box(w + 0.14, h + 0.14, 0.12, DARK, 0.05));
    const t = canvas(pw, ph, (c) => draw(c, pw, ph)), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); face.position.z = 0.072; g.add(face); return g;
  };
  const dashboard = (title, tiles) => (c, w, h) => {
    c.fillStyle = "#0a1530"; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = '700 30px "DM Sans", sans-serif'; c.fillText(title, 22, 42);
    c.fillStyle = "#34d399"; c.beginPath(); c.arc(w - 30, 32, 9, 0, 7); c.fill();
    tiles.forEach(([name, value], i) => { const x = 20 + (i % 3) * ((w - 40) / 3), y = 64 + Math.floor(i / 3) * 74; c.fillStyle = "#15274d"; c.fillRect(x, y, (w - 40) / 3 - 10, 64); c.fillStyle = "#8fb0e8"; c.font = '500 17px "DM Sans", sans-serif'; c.fillText(name, x + 10, y + 23); c.fillStyle = "#fff"; c.font = '700 26px "DM Sans", sans-serif'; c.fillText(value, x + 10, y + 53); });
    c.strokeStyle = "#60a5fa"; c.lineWidth = 4; c.beginPath(); for (let x = 20; x <= w - 20; x += 24) c.lineTo(x, h - 40 - Math.abs(Math.sin(x * 0.021) * 40) - (x / w) * 26); c.stroke();
  };
  // dashes that travel along a path, so a link reads as data moving
  const link = (pts, color = SKY, n = 14, speed = 0.18) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const dots = Array.from({ length: n }, () => add(box(0.16, 0.035, 0.035, color, 0.01, glow(color))));
    anim.push((t) => dots.forEach((d, i) => { const k = (i / n + t * speed) % 1; d.position.copy(curve.getPointAt(k)); const tan = curve.getTangentAt(k); d.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tan); }));
  };
  const tower = (w, h, d, x, z, to = root, color = NAVY) => {
    const g = group(x, 0, z, to); add(box(w, h, d, color, 0.05), 0, h / 2, 0, g);
    for (let y = 0.22; y < h - 0.12; y += 0.22) { add(box(w + 0.015, 0.06, d * 0.82, SKY, 0.01, mat(SKY, { emissive: SKY, emissiveIntensity: 0.35 })), 0, y, 0, g); add(box(w * 0.82, 0.06, d + 0.015, SKY, 0.01, mat(SKY, { emissive: SKY, emissiveIntensity: 0.35 })), 0, y, 0, g); }
    add(box(w * 0.5, 0.1, d * 0.5, GREY), 0, h + 0.05, 0, g); return g;
  };
  // a service robot: wheeled base, body, face screen
  const robot = (x, z, style, to = root) => {
    const g = group(x, 0, z, to);
    add(cyl(0.38, 0.44, 0.22, DARK), 0, 0.11, 0, g); add(ring(0.41, 0.022, CYAN), 0, 0.23, 0, g);
    if (style === "delivery") {
      add(box(0.66, 1.15, 0.54, WHITE, 0.14), 0, 0.84, 0, g);
      [0.62, 0.92].forEach((y) => { add(box(0.5, 0.22, 0.04, NAVY, 0.02), 0, y, 0.28, g); add(box(0.14, 0.035, 0.03, CYAN, 0.01, glow(CYAN)), 0, y + 0.04, 0.31, g); });
    } else if (style === "cleaner") { add(cyl(0.42, 0.46, 0.55, BLUE), 0, 0.5, 0, g); add(cyl(0.3, 0.36, 0.35, WHITE), 0, 0.95, 0, g); }
    else { add(cyl(0.17, 0.3, 0.9, WHITE), 0, 0.68, 0, g); [-1, 1].forEach((s) => { const arm = add(box(0.09, 0.55, 0.11, GREY, 0.04), s * 0.33, 0.85, 0, g); arm.rotation.z = s * 0.28; anim.push((t) => (arm.rotation.x = Math.sin(t * 2.4 + s) * 0.35)); }); }
    const head = group(0, style === "delivery" ? 1.68 : style === "cleaner" ? 1.38 : 1.42, 0, g);
    add(box(0.56, 0.4, 0.4, WHITE, 0.17), 0, 0, 0, head); add(box(0.44, 0.27, 0.04, DARK, 0.09), 0, 0, 0.21, head);
    [-0.1, 0.1].forEach((e) => { const eye = add(ball(0.042, CYAN, glow(CYAN)), e, 0.01, 0.235, head); anim.push((t) => (eye.scale.y = Math.sin(t * 1.7 + x) > 0.96 ? 0.15 : 1)); });
    add(cyl(0.012, 0.012, 0.18, GREY), 0, 0.3, 0, head); add(ball(0.04, AMBER, glow(AMBER)), 0, 0.41, 0, head);
    anim.push((t) => { head.rotation.y = Math.sin(t * 0.9 + x * 2) * 0.4; });
    return g;
  };
  const floor = (w = 8, d = 5.6, color = 0xdbe6fa) => { if (opts.floor === false) return; add(box(w, 0.22, d, color, 0.1), 0, -0.11, 0); for (let x = -w / 2 + 0.8; x < w / 2; x += 0.8) add(box(0.012, 0.004, d - 0.3, 0xa9bfe8, 0.001), x, 0.003, 0); for (let z = -d / 2 + 0.8; z < d / 2; z += 0.8) add(box(w - 0.3, 0.004, 0.012, 0xa9bfe8, 0.001), 0, 0.003, z); };
  const chip = (s = 1) => { const g = new THREE.Group(); g.add(box(0.36 * s, 0.09 * s, 0.36 * s, DARK, 0.02)); add(box(0.2 * s, 0.02 * s, 0.2 * s, AMBER, 0.01, mat(AMBER, { metalness: 0.6, roughness: 0.3 })), 0, 0.055 * s, 0, g); for (let i = -2; i <= 2; i++) [-1, 1].forEach((q) => { add(box(0.09 * s, 0.025 * s, 0.035 * s, GREY, 0.005), q * 0.22 * s, -0.02 * s, i * 0.065 * s, g); add(box(0.035 * s, 0.025 * s, 0.09 * s, GREY, 0.005), i * 0.065 * s, -0.02 * s, q * 0.22 * s, g); }); return g; };
  const phone = (open) => { const g = new THREE.Group(); g.add(box(0.8, 0.1, 1.5, DARK, 0.045)); if (open) { add(box(0.68, 0.03, 1.36, 0x14532d, 0.01), 0, 0.06, 0, g); for (let i = 0; i < 9; i++) add(box(0.1, 0.035, 0.07, i % 3 ? GREY : NAVY, 0.008), ((i % 3) - 1) * 0.19, 0.09, -0.5 + Math.floor(i / 3) * 0.14, g); add(box(0.3, 0.015, 0.3, AMBER, 0.005), 0, 0.078, 0.2, g); } else { const s = screen(0.66, 1.34, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#60a5fa"); gr.addColorStop(1, "#1d4ed8"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = '700 64px "DM Sans", sans-serif'; c.textAlign = "center"; c.fillText("9:41", w / 2, h * 0.3); }, 256, 512); s.rotation.x = -Math.PI / 2; s.position.y = 0.0; s.children[0].visible = false; g.add(s); s.position.y = 0.01; } return g; };

  if (kind === "samsung") {
    floor();
    add(box(7.2, 0.3, 1.25, NAVY, 0.1), 0, 0.5, 0.6); add(box(7.1, 0.06, 1.0, DARK, 0.02), 0, 0.68, 0.6);
    [-3, -1, 1, 3].forEach((x) => add(box(0.18, 0.4, 1, GREY), x, 0.2, 0.6));
    for (let i = 0; i < 24; i++) { const r = add(cyl(0.07, 0.07, 1.02, GREY, 12), 0, 0.68, 0.6); r.rotation.x = Math.PI / 2; anim.push((t) => (r.position.x = -3.5 + ((i * 0.3 + t * 0.5) % 7.1))); }
    // phones ride the line; each stops under the arm, takes its chip, and leaves as a finished phone
    const period = 3.4, ease = (k) => k * k * (3 - 2 * k), clamp = (v) => Math.min(1, Math.max(0, v));
    const units = [0, 1, 2].map((i) => { const a = phone(true), b = phone(false); root.add(a, b); const c = chip(0.85); a.add(c); c.position.set(0, 0.14, 0.2); return { a, b, c, i }; });
    anim.push((t) => units.forEach(({ a, b, c, i }) => { const k = (t / period + i) % 3; const x = k < 0.5 ? -3.2 + ease(k / 0.5) * 3.2 : k < 1.1 ? 0 : -0 + ((k - 1.1) / 1.9) * 3.4; [a, b].forEach((p) => p.position.set(x, 0.79, 0.6)); c.visible = k > 0.86; a.visible = k < 1.7; b.visible = k >= 1.7; }));
    // the placing arm
    add(cyl(0.5, 0.6, 0.45, BLUE), 0, 0.22, -0.9);
    const shoulder = group(0, 0.6, -0.9); add(ball(0.26, DARK), 0, 0, 0, shoulder);
    add(box(0.26, 1.7, 0.26, BLUE, 0.1), 0, 0.85, 0, shoulder); const elbow = group(0, 1.7, 0, shoulder); add(ball(0.22, DARK), 0, 0, 0, elbow);
    add(box(0.2, 0.2, 1.5, WHITE, 0.08), 0, 0, 0.75, elbow); const wrist = group(0, 0, 1.5, elbow); add(ball(0.15, DARK), 0, 0, 0, wrist);
    const rod = add(cyl(0.05, 0.05, 0.5, GREY, 16), 0, -0.25, 0, wrist), head = add(box(0.34, 0.1, 0.34, CYAN, 0.03), 0, -0.52, 0, wrist); const held = chip(0.85); wrist.add(held); held.position.y = -0.62;
    anim.push((t) => { const k = (t / period) % 1, down = clamp(1 - Math.abs(k - 0.86) / 0.3); const drop = ease(down) * 0.62; wrist.position.y = -drop * 0.6; rod.scale.y = 1 + drop * 0.5; rod.position.y = -0.25 - drop * 0.12; head.position.y = -0.52 - drop * 0.25; held.position.y = -0.62 - drop * 0.25; held.visible = k > 0.35 && k < 0.86; });
    // chip feeder and inspection gate
    add(box(1.1, 0.6, 0.8, WHITE, 0.1), -1.9, 0.3, -1.2); for (let i = 0; i < 6; i++) add(chip(0.7), -2.2 + (i % 3) * 0.32, 0.66, -1.36 + Math.floor(i / 3) * 0.32);
    [-0.15, 1.35].forEach((z) => add(box(0.18, 1.5, 0.18, GREY, 0.05), 2.2, 0.75, z)); add(box(0.34, 0.22, 1.7, NAVY, 0.06), 2.2, 1.55, 0.6);
    const beam = add(box(0.05, 0.02, 1.2, GREEN, 0.008, glow(GREEN)), 2.2, 0.86, 0.6); anim.push((t) => (beam.position.x = 2.2 + Math.sin(t * 3) * 0.3));
    label("Chip placement", 0, 3.05, -0.3, 1.15); label("Inspection", 2.3, 2.15, 0.6); label("Finished phone", 3.1, 1.35, 1.9); label("Components", -2.6, 1.35, -1.2);
  }

  if (kind === "disruptx") {
    floor(9, 6.2);
    const s = screen(3.5, 2.0, dashboard("IoT Platform", [["Air quality", "AQI 42"], ["Water", "pH 7.2"], ["Assets", "128 live"], ["Energy", "412 kW"], ["Waste bins", "63%"], ["Parking", "24 free"]])); s.position.set(0, 2.05, -0.9); root.add(s);
    add(cyl(0.08, 0.08, 1.1, GREY), 0, 0.55, -0.95); add(cyl(0.6, 0.7, 0.14, NAVY), 0, 0.07, -0.95);
    const spot = (x, z, name, build, ly = 1.6) => { const g = group(x, 0, z); add(cyl(0.55, 0.6, 0.12, WHITE), 0, 0.06, 0, g); add(ring(0.56, 0.018, BLUE), 0, 0.13, 0, g); build(g); label(name, x, ly, z, 0.95); const w = add(ring(0.2, 0.012, CYAN), 0, 1.0, 0, g); anim.push((t) => { const k = (t * 0.7 + x * 0.3) % 1; w.scale.setScalar(1 + k * 2); w.visible = k < 0.8; }); link([[x, 0.5, z], [x * 0.55, 1.5, (z - 0.9) / 2], [0, 1.05, -0.9]], SKY, 9, 0.28); };
    spot(-3.4, -1.4, "Air quality", (g) => { add(cyl(0.05, 0.05, 0.6, GREY), 0, 0.4, 0, g); add(box(0.46, 0.5, 0.34, WHITE, 0.1), 0, 0.92, 0, g); for (let i = 0; i < 4; i++) add(box(0.3, 0.03, 0.02, NAVY, 0.005), 0, 0.78 + i * 0.08, 0.18, g); add(ball(0.04, GREEN, glow(GREEN)), 0.14, 1.1, 0.18, g); });
    spot(-3.3, 1.2, "Water quality", (g) => { add(cyl(0.34, 0.34, 0.55, 0x60a5fa, 32, mat(0x60a5fa, { transparent: true, opacity: 0.55 })), 0, 0.42, 0, g); add(cyl(0.07, 0.07, 0.6, DARK), 0, 0.72, 0, g); add(box(0.24, 0.16, 0.24, WHITE, 0.05), 0, 1.04, 0, g); const b = add(ball(0.05, WHITE), 0.15, 0.3, 0.1, g); anim.push((t) => (b.position.y = 0.2 + ((t * 0.3) % 0.42))); });
    spot(-1.25, 2.1, "Asset tracking", (g) => { add(box(0.55, 0.42, 0.45, AMBER, 0.04), -0.05, 0.34, 0, g); add(box(0.18, 0.1, 0.14, DARK, 0.04), -0.05, 0.6, 0, g); add(ball(0.035, CYAN, glow(CYAN)), -0.05, 0.67, 0, g); }, 1.25);
    spot(1.25, 2.1, "Smart parking", (g) => { add(box(0.7, 0.16, 0.36, BLUE, 0.07), 0, 0.3, 0, g); add(box(0.38, 0.16, 0.34, SKY, 0.08), -0.04, 0.44, 0, g); [-0.22, 0.22].forEach((x) => [-0.19, 0.19].forEach((z) => { const w = add(cyl(0.09, 0.09, 0.08, DARK, 16), x, 0.22, z, g); w.rotation.x = Math.PI / 2; })); }, 1.25);
    spot(3.3, 1.2, "Waste bin", (g) => { add(cyl(0.3, 0.24, 0.6, 0x0f766e), 0, 0.42, 0, g); add(cyl(0.32, 0.32, 0.08, GREY), 0, 0.76, 0, g); add(ball(0.05, GREEN, glow(GREEN)), 0, 0.84, 0, g); });
    spot(3.4, -1.4, "Energy meter", (g) => { add(box(0.5, 0.66, 0.26, WHITE, 0.08), 0, 0.52, 0, g); add(box(0.34, 0.18, 0.02, DARK, 0.01), 0, 0.66, 0.14, g); for (let i = 0; i < 4; i++) add(box(0.05, 0.07, 0.02, CYAN, 0.005, glow(CYAN)), -0.1 + i * 0.07, 0.66, 0.155, g); add(ball(0.05, AMBER, glow(AMBER)), 0, 0.38, 0.14, g); }, 1.45);
    add(cyl(0.04, 0.07, 1.5, GREY), 2.0, 0.75, -2.2); [0.25, 0.42].forEach((r) => add(ring(r, 0.015, SKY), 2.0, 1.5, -2.2)); label("LoRaWAN gateway", 2.4, 2.05, -2.2, 0.9);
  }

  if (kind === "aldar") {
    floor(9, 6.4);
    const cluster = (x, z, name, plan) => { const g = group(x, 0, z); add(cyl(1.15, 1.2, 0.14, WHITE, 48), 0, 0.07, 0, g); add(ring(1.16, 0.02, BLUE), 0, 0.15, 0, g); plan.forEach(([bx, bz, h]) => tower(0.42, h, 0.42, bx, bz, g)); [[0.75, 0.45], [-0.75, 0.5], [0.1, 0.85]].forEach(([tx, tz]) => { add(cyl(0.03, 0.04, 0.25, 0x7c5a3a, 8), tx, 0.27, tz, g); add(ball(0.17, GREEN), tx, 0.5, tz, g); }); label(name, x, Math.max(...plan.map((p) => p[2])) + 0.75, z, 1.05); };
    cluster(-2.9, -1.3, "Saadiyat", [[-0.4, -0.2, 1.5], [0.3, -0.35, 1.1], [0.15, 0.35, 0.7]]);
    cluster(2.9, -1.3, "Mamsha", [[-0.45, 0, 0.9], [0.1, -0.4, 1.35], [0.55, 0.2, 0.8]]);
    cluster(-2.3, 1.85, "The Grove", [[-0.25, -0.2, 0.75], [0.35, 0.1, 1.0]]);
    // the command and control centre that joins them
    const hq = group(0.7, 0, 0.7); add(box(2.6, 0.2, 1.8, NAVY, 0.08), 0, 0.1, 0, hq);
    [-0.82, 0, 0.82].forEach((x, i) => { const s = screen(0.74, 0.52, dashboard(["Access", "Energy", "Parking"][i], [["Live", ["312", "68%", "41"][i]]]), 320, 224); s.position.set(x, 0.95, -0.55); s.rotation.y = -x * 0.25; hq.add(s); });
    [-0.6, 0.6].forEach((x) => { add(box(0.8, 0.3, 0.4, GREY, 0.05), x, 0.35, 0.25, hq); const sc = screen(0.36, 0.22, dashboard("", []), 160, 100); sc.position.set(x, 0.65, 0.18); hq.add(sc); add(ball(0.13, BLUE), x, 0.62, 0.66, hq); add(cyl(0.12, 0.17, 0.3, DARK), x, 0.36, 0.66, hq); });
    label("Command and control centre", 0.7, 1.75, 1.0, 1.05);
    const a = [-2.9, 0.25, -1.3], b = [2.9, 0.25, -1.3], c = [-2.3, 0.25, 1.85], h = [0.7, 0.3, 0.7];
    [[a, h], [b, h], [c, h], [a, b], [a, c]].forEach(([p, q]) => link([p, [(p[0] + q[0]) / 2, 0.75, (p[2] + q[2]) / 2], q], BLUE, 12, 0.14));
  }

  if (kind === "terminus") {
    floor(9, 5.8);
    robot(-2.9, 0.9, "host"); robot(-1.7, 1.35, "delivery"); robot(-0.5, 1.6, "cleaner");
    // the digital twin: the same buildings as a live wire model on a table
    const tw = group(1.9, 0, -0.5); add(box(3.3, 0.5, 2.5, NAVY, 0.1), 0, 0.25, 0, tw);
    const wire = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    [[-0.95, -0.4, 0.62, 1.7], [0.1, -0.55, 0.55, 1.25], [0.95, 0.1, 0.6, 1.5], [-0.25, 0.5, 0.7, 0.85]].forEach(([x, z, w, h]) => {
      const g = group(x, 0.5, z, tw), geo = new THREE.BoxGeometry(w, h, w);
      add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.16, depthWrite: false })), 0, h / 2, 0, g);
      for (let y = 0; y <= h + 0.001; y += h / 6) [[0, w / 2, w, 0.018], [0, -w / 2, w, 0.018], [w / 2, 0, 0.018, w], [-w / 2, 0, 0.018, w]].forEach(([px, pz, sx, sz]) => add(new THREE.Mesh(new THREE.BoxGeometry(sx, 0.018, sz), wire), px, y, pz, g));
      [-1, 1].forEach((i) => [-1, 1].forEach((j) => add(new THREE.Mesh(new THREE.BoxGeometry(0.024, h, 0.024), wire), (i * w) / 2, h / 2, (j * w) / 2, g)));
      const scan = add(box(w + 0.05, 0.035, w + 0.05, CYAN, 0.01, glow(CYAN)), 0, 0, 0, g); anim.push((t) => (scan.position.y = ((t * 0.35 + x) % 1 + 1) % 1 * h));
    });
    link([[-1.7, 1.9, 1.35], [-0.4, 2.5, 0.6], [1.2, 2.2, -0.5]], CYAN, 12, 0.2);
    label("Service robots", -1.9, 2.55, 1.2, 1.1); label("Digital twin", 1.9, 2.9, -0.5, 1.1);
  }

  if (kind === "marketplace") {
    floor(8.6, 5.4);
    const items = [["Sensors", GREEN], ["Gateways", AMBER], ["Dashboards", BLUE], ["Apps", CYAN]];
    add(box(7.4, 0.3, 1.5, NAVY, 0.1), 0, 0.15, 0.2);
    items.forEach(([name, col], i) => { const x = -2.7 + i * 1.8, g = group(x, 0.3, 0.2); add(box(1.3, 0.14, 1.1, WHITE, 0.06), 0, 0.07, 0, g); const item = group(0, 0.85, 0, g);
      if (i === 0) { add(box(0.55, 0.65, 0.4, WHITE, 0.12), 0, 0, 0, item); add(ball(0.09, col, glow(col)), 0, 0.12, 0.22, item); }
      if (i === 1) { add(box(0.8, 0.3, 0.55, GREY, 0.08), 0, -0.1, 0, item); [-0.25, 0.25].forEach((q) => add(cyl(0.025, 0.025, 0.6, DARK, 10), q, 0.3, 0, item)); add(ball(0.05, col, glow(col)), 0, 0.02, 0.3, item); }
      if (i === 2) { item.add(screen(1.0, 0.68, dashboard("Live", [["Temp", "22C"], ["Air", "42"], ["Power", "412"]]), 480, 320)); }
      if (i === 3) { for (let k = 0; k < 4; k++) add(box(0.34, 0.34, 0.14, [BLUE, CYAN, GREEN, AMBER][k], 0.08), ((k % 2) - 0.5) * 0.42, (Math.floor(k / 2) - 0.5) * -0.42, 0, item); }
      anim.push((t) => { item.position.y = 0.85 + Math.sin(t * 1.6 + i) * 0.09; item.rotation.y = Math.sin(t * 0.8 + i) * 0.45; }); label(name, x, 2.05, 0.2, 0.95); });
    label("Disrupt-X Marketplace", 0, 2.85, -0.6, 1.3);
    link([[-3.2, 0.45, 1.1], [0, 0.45, 1.25], [3.2, 0.45, 1.1]], SKY, 20, 0.1);
  }

  if (kind === "hospitality") {
    floor(8, 5.6);
    add(box(2.4, 1.0, 0.8, NAVY, 0.1), 1.6, 0.5, -1.4); add(box(2.6, 0.1, 0.95, WHITE, 0.04), 1.6, 1.05, -1.4); label("Reception", 1.6, 2.0, -1.4);
    [-3, -2].forEach((x) => { add(box(0.85, 2.1, 0.12, SKY, 0.04), x, 1.05, -2.4); add(box(0.04, 2.0, 0.02, NAVY, 0.005), x, 1.05, -2.33); }); label("Guest rooms", -2.5, 2.6, -2.4);
    const d = robot(0, 0.8, "delivery"); anim.push((t) => { const a = t * 0.5; d.position.set(Math.cos(a) * 2.2 - 0.4, 0, Math.sin(a) * 1.0 + 0.8); d.rotation.y = -a; });
    robot(1.6, -0.5, "host"); robot(-2.6, 0.2, "cleaner"); label("Delivery robot", -0.4, 2.45, 1.6); label("Concierge", 2.5, 1.95, -0.3);
  }

  if (kind === "residential") {
    floor(8.4, 5.8);
    const house = group(0, 0, -0.2); add(box(3.6, 0.14, 2.6, WHITE, 0.05), 0, 0.07, 0, house); add(box(3.6, 1.6, 0.14, WHITE, 0.04), 0, 0.9, -1.25, house); add(box(0.14, 1.6, 2.6, WHITE, 0.04), -1.75, 0.9, 0, house);
    add(box(1.3, 0.4, 0.6, BLUE, 0.14), -0.6, 0.35, -0.7, house); add(box(1.3, 0.4, 0.16, BLUE, 0.07), -0.6, 0.65, -0.95, house); const tv = screen(1.0, 0.6, dashboard("Home", [["AC", "23C"], ["Lights", "On"], ["Door", "Locked"]]), 480, 290); tv.position.set(0.8, 1.05, -1.1); house.add(tv);
    const lamp = add(ball(0.2, AMBER, glow(AMBER)), 1.45, 1.35, -0.5, house); add(cyl(0.025, 0.025, 1.2, DARK, 8), 1.45, 0.65, -0.5, house); anim.push((t) => lamp.scale.setScalar(0.85 + Math.sin(t * 2) * 0.15));
    [["Smart lock", -3.2, 1.0, AMBER], ["Climate", -2.6, -1.9, CYAN], ["Cameras", 2.9, -1.6, BLUE], ["Lighting", 3.2, 0.9, AMBER], ["Sensors", 0, 2.1, GREEN]].forEach(([name, x, z, col]) => { add(cyl(0.3, 0.34, 0.5, WHITE), x, 0.25, z); add(ball(0.14, col, glow(col)), x, 0.65, z); label(name, x, 1.2, z, 0.95); link([[x, 0.6, z], [x / 2, 1.9, z / 2 - 0.2], [0, 1.4, -0.6]], col, 8, 0.25); });
    label("Smart home mock up", 0, 2.55, -1.2, 1.15);
  }

  if (kind === "infratwin") {
    floor(8.6, 5.6, 0xc9d8f5);
    const glass = mat(0x9fc4ff, { transparent: true, opacity: 0.35, depthWrite: false });
    const shell = add(new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 7, 40, 1, true), glass), 0, 1.0, 0.5); shell.rotation.z = Math.PI / 2;
    for (let x = -3.5; x <= 3.5; x += 1) { const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 10, 48), mat(BLUE)), x, 1.0, 0.5); r.rotation.y = Math.PI / 2; }
    const water = add(cyl(0.5, 0.5, 7, BLUE, 24, mat(0x2563eb, { transparent: true, opacity: 0.6 })), 0, 0.5, 0.5); water.rotation.z = Math.PI / 2;
    [-2.5, 0, 2.5].forEach((x, i) => { const s = add(ball(0.13, GREEN, glow(i === 1 ? AMBER : GREEN)), x, 1.98, 0.5); anim.push((t) => s.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.25)); label(["Gas", "Level", "Flow"][i], x, 2.45, 0.5, 0.95); });
    const crawl = add(box(0.4, 0.22, 0.4, AMBER, 0.08), 0, 0.95, 0.5); anim.push((t) => (crawl.position.x = Math.sin(t * 0.45) * 3));
    const s = screen(2.6, 1.3, dashboard("Tunnel twin", [["H2S", "3 ppm"], ["Level", "41%"], ["Health", "Good"]])); s.position.set(0, 2.2, -2.1); root.add(s); label("Digital twin of the tunnel", 0, 3.35, -2.1, 1.1);
    link([[0, 2.0, 0.5], [0.4, 2.6, -0.8], [0, 2.2, -2]], CYAN, 10, 0.25);
  }

  if (kind === "crowd") {
    floor(8.6, 6);
    add(box(8.2, 0.02, 1.3, DARK, 0.005), 0, 0.012, 1.5); for (let x = -3.6; x < 4; x += 0.9) add(box(0.4, 0.008, 0.06, WHITE, 0.002), x, 0.028, 1.5);
    [BLUE, WHITE, AMBER].forEach((col, i) => { const car = group(0, 0, 1.2 + (i % 2) * 0.6); add(box(0.75, 0.2, 0.38, col, 0.09), 0, 0.2, 0, car); add(box(0.38, 0.16, 0.34, SKY, 0.08), -0.04, 0.36, 0, car); anim.push((t) => (car.position.x = -4 + ((t * (0.8 + i * 0.2) + i * 2.7) % 8))); });
    for (let i = 0; i < 26; i++) { const g = group(); const col = [BLUE, NAVY, SKY, GREY][i % 4]; add(cyl(0.09, 0.12, 0.34, col, 12), 0, 0.2, 0, g); add(ball(0.09, 0xf1c9a5), 0, 0.47, 0, g); const r = 0.5 + (i % 7) * 0.2, sp = 0.15 + (i % 5) * 0.05; anim.push((t) => { const a = i * 2.4 + t * sp; g.position.set(-0.4 + Math.cos(a) * r * 1.5, 0, -0.9 + Math.sin(a) * r * 0.8); }); }
    const cam = (x, z) => { add(cyl(0.05, 0.05, 2.0, GREY, 10), x, 1.0, z); const h = group(x, 2.05, z); add(box(0.45, 0.24, 0.24, WHITE, 0.08), 0, 0, 0, h); add(ball(0.08, DARK), 0.24, 0, 0, h); anim.push((t) => (h.rotation.y = (x > 0 ? Math.PI : 0) + Math.sin(t * 0.7) * 0.5)); };
    cam(-3.6, -1.6); cam(3.4, -1.8);
    const heat = add(new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.3, depthWrite: false })), -0.4, 0.035, -0.9); heat.rotation.x = -Math.PI / 2; anim.push((t) => heat.scale.setScalar(1 + Math.sin(t * 1.5) * 0.18));
    label("AI camera", -3.4, 2.6, -1.6); label("Crowd density", -0.4, 1.35, -0.9, 1.05); label("Traffic flow", 2.6, 1.0, 1.5);
  }

  if (kind === "northmark") {
    floor(7, 5);
    add(box(3.4, 0.14, 1.5, WHITE, 0.05), 0, 0.95, 0); [-1.5, 1.5].forEach((x) => add(box(0.12, 0.9, 1.2, GREY, 0.03), x, 0.45, 0));
    const s = screen(2.1, 1.2, dashboard("AI product build", [["Ideas", "12"], ["Tests", "48"], ["Shipped", "5"]])); s.position.set(0, 1.85, -0.35); root.add(s); add(box(0.14, 0.4, 0.1, GREY), 0, 1.15, -0.4); add(box(1.1, 0.06, 0.4, NAVY, 0.02), 0, 1.06, 0.35);
    [["Strategy", -2.6, 2.2], ["AI", 2.6, 2.3], ["Delivery", 2.7, 1.1]].forEach(([n, x, y], i) => { const c = chip(1.3); c.position.set(x, y - 0.45, 0); root.add(c); anim.push((t) => { c.rotation.y = t * 0.6 + i; c.position.y = y - 0.45 + Math.sin(t + i) * 0.1; }); label(n, x, y + 0.1, 0); link([[x, y - 0.45, 0], [x / 2, y + 0.1, 0], [0, 2.0, -0.3]], CYAN, 8, 0.22); });
  }

  return { root, update: (t) => anim.forEach((f) => f(t)) };
}

// the same light, shadow and camera everywhere
export function stageFor(THREE, scene, renderer) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x33508f, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(4, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); sun.shadow.bias = -0.0004; scene.add(sun);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  return (aspect, turn = 0, lift = 0) => { cam.aspect = aspect; cam.updateProjectionMatrix(); const d = 16.2 * Math.max(1, 1.45 / aspect); cam.position.set(Math.sin(turn) * d * 0.86, d * (0.47 + lift), Math.cos(turn) * d * 0.86); cam.lookAt(0, 0.9, 0); return cam; };
}
