"use client";
import { useEffect, useRef } from "react";
import { buildScene } from "@/lib/scenes";

// A 3D stage for the career: a turning disc, always whole in frame, with the employer's name raised in front of the work done there.
// The intro is Mark's character standing on the disc, waving and jumping; each role is its own animated scene (lib/scenes.js).
type Stop = { name: string; scene?: string };
const stops: Stop[] = [
  { name: "MARK" },
  { name: "SAMSUNG", scene: "samsung" },
  { name: "DISRUPT-X", scene: "disruptx" },
  { name: "ALDAR", scene: "aldar" },
  { name: "TERMINUS", scene: "terminus" },
  { name: "NORTHMARK", scene: "northmark" },
];
// [sheet, frame width, frame height, standing height, frames per second, times round]
const acts = [["wave", 356, 688, 674, 8, 3], ["jump", 360, 699, 679, 11, 1]] as const;
const TALL = 4.1; // how tall he stands on the disc, in scene units

export function CareerStage({ at }: { at: number }) {
  const box = useRef<HTMLDivElement>(null), want = useRef(at);
  want.current = at;
  useEffect(() => {
    const el = box.current!; let dead = false, stop = () => {};
    Promise.all([import("three"), import("three/examples/jsm/loaders/FontLoader.js"), import("three/examples/jsm/geometries/TextGeometry.js")]).then(async ([THREE, { FontLoader }, { TextGeometry }]) => {
      if (dead) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let gl: InstanceType<typeof THREE.WebGLRenderer>;
      try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { el.classList.add("cd-flat"); return; }
      gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); el.appendChild(gl.domElement);
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

      // the character: one flat sheet of frames at a time on an upright card, with a soft shadow at his feet
      const loader = new THREE.TextureLoader();
      const me = new THREE.Group(); me.position.set(0, -1.24, -0.2); scene.add(me);
      const sheets = acts.map(([name, w, h, stand]) => {
        const map = loader.load(`/img/buddy/big-${name}.webp`); map.colorSpace = THREE.SRGBColorSpace; map.repeat.set(1 / 12, 1); map.anisotropy = 4;
        const tall = (TALL * h) / stand;
        const card = new THREE.Mesh(new THREE.PlaneGeometry((tall * w) / h, tall), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.04, toneMapped: false }));
        card.position.y = tall / 2 - (tall * (h - stand)) / h / 2; card.visible = false; me.add(card);
        return { map, card };
      });
      const shade = document.createElement("canvas"); shade.width = shade.height = 128;
      { const x = shade.getContext("2d")!, g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(7,19,46,.45)"); g.addColorStop(1, "rgba(7,19,46,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shade), transparent: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.01; me.add(shadow);
      let act = 0, round = 0, frame = 0, held = 0;
      const play = (dt: number) => {
        const [, , , , fps, times] = acts[act];
        held += still ? 0 : dt;
        if (held >= 1 / fps) { held = 0; if (++frame === 12) { frame = 0; if (++round === times) { round = 0; act = (act + 1) % acts.length; } } }
        sheets.forEach((q, k) => { q.card.visible = k === act; });
        sheets[act].map.offset.x = frame / 12;
      };

      // the disc, its ring, and the room behind
      const hemi = new THREE.HemisphereLight(0xffffff, 0x223366, 1.7), sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(3, 6, 5); scene.add(hemi, sun);
      const stage = new THREE.Group(); stage.position.y = -1.35; scene.add(stage);
      const discM = new THREE.MeshStandardMaterial({ roughness: 0.5 }), disc = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 0.22, 96), discM); stage.add(disc);
      const ringM = new THREE.MeshBasicMaterial(), ring = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.012, 8, 120), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; stage.add(ring);
      const face = new THREE.MeshBasicMaterial(), side = new THREE.MeshStandardMaterial({ roughness: 0.55 });
      let names: InstanceType<typeof THREE.Group>[] = [];
      new FontLoader().load("/font/helvetiker_bold.typeface.json", (font) => {
        if (dead) return;
        names = stops.map((s) => {
          const word = new THREE.Group();
          const gs = [...s.name].map((ch) => { const g = new TextGeometry(ch, { font, size: 0.66, depth: 0.24, curveSegments: 6, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.018, bevelSegments: 2 }); g.computeBoundingBox(); return g; });
          const widths = gs.map((g) => g.boundingBox!.max.x + 0.08), total = widths.reduce((a, b) => a + b, 0), k = Math.min(1, 4.9 / total), R = 2.95;
          let x = 0;
          gs.forEach((g, i) => { const a = ((x + widths[i] / 2 - total / 2) * k) / R; g.translate(-(widths[i] - 0.08) / 2, 0, 0); const m = new THREE.Mesh(g, [face, side]); m.scale.setScalar(k); m.position.set(Math.sin(a) * R, 0.11, Math.cos(a) * R - 0.2); m.rotation.y = a; word.add(m); x += widths[i]; });
          word.visible = false; stage.add(word); return word;
        });
        cur = -1;
      });

      const paint = () => {
        const night = document.documentElement.dataset.theme !== "light";
        discM.color.set(night ? 0x14264d : 0xdbe6fa); ringM.color.set(night ? 0x60a5fa : 0x1d5fd0);
        face.color.set(night ? 0xffffff : 0x1d5fd0); side.color.set(night ? 0x2f7bff : 0x0b2a78);
      };
      paint();
      const theme = new MutationObserver(paint); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      type Built = ReturnType<typeof buildScene>;
      const built = new Map<string, Built>();
      const sceneFor = (kind: string) => built.get(kind) ?? built.set(kind, (() => { const b = buildScene(THREE, kind, { floor: false }); b.root.visible = false; scene.add(b.root); return b; })()).get(kind)!;
      let high = 0; // 0 looks straight at the figure, 1 looks down on a scene

      let cur = -1, since = 0;
      let W = 0, H = 0;
      const size = () => { W = el.clientWidth; H = el.clientHeight; if (!W || !H) return; gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
      const ro = new ResizeObserver(size); ro.observe(el); size();
      let mx = 0, my = 0;
      const point = (e: PointerEvent) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; };
      addEventListener("pointermove", point, { passive: true });
      let seen = true; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(el);
      let last = 0, raf = 0;
      const loop = (ms: number) => {
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (ms - last) / 1000); last = ms;
        if (!seen) return;
        const t = ms / 1000, i = Math.min(stops.length - 1, Math.max(0, want.current));
        const kind = stops[i].scene;
        if (i !== cur) {
          cur = i; since = 0;
          names.forEach((g, k) => { g.visible = k === i; if (k === i) g.children.forEach((m, j) => { m.userData.t = -j * 0.07; }); });
          built.forEach((b) => (b.root.visible = false));
          if (kind) sceneFor(kind).root.visible = true;
          me.visible = !kind; act = round = frame = held = 0;
        }
        since += dt;
        if (!kind) {
          play(dt);
          const k = still ? 1 : Math.min(1, since / 0.7), e = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
          me.scale.setScalar(Math.max(0.001, e));
          me.rotation.y = still ? 0 : mx * 0.22;
        }
        stage.rotation.y = still ? 0 : Math.sin(t * 0.35) * 0.1 + mx * 0.08;
        high += ((kind ? 1 : 0) - high) * (still ? 1 : Math.min(1, dt * 4));
        if (kind) {
          const b = sceneFor(kind), k = still ? 1 : Math.min(1, since / 0.8), e = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
          b.update(still ? 3 : t);
          b.root.scale.setScalar(Math.max(0.001, 0.72 * e)); b.root.position.set(0, -1.22, -0.25);
          b.root.rotation.y = stage.rotation.y + (still ? 0 : Math.sin(t * 0.4) * 0.14);
        }
        // stand far enough back that the whole disc is inside the frame at any shape of window
        const fit = Math.max(cam.aspect > 1.2 ? 1 + high * 0.16 : 1, (1.15 + high * 0.1) / Math.max(0.4, cam.aspect));
        cam.position.set(mx * 0.5, (1.25 + high * 4.1 - my * 0.25) * fit, (11.2 - high * 1.9) * fit); cam.lookAt(0, 0.35 - high * 0.6, 0);
        names[cur]?.children.forEach((m) => { m.userData.t = Math.min(1, m.userData.t + dt * 1.8); const k = Math.max(0, m.userData.t), e = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; m.position.y = -0.9 + 1.01 * e; m.visible = k > 0; });
        gl.render(scene, cam);
      };
      raf = requestAnimationFrame(loop);
      stop = () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); theme.disconnect(); removeEventListener("pointermove", point); gl.dispose(); gl.domElement.remove(); };
    });
    return () => { dead = true; stop(); };
  }, []);
  return <div ref={box} className="cd-stage" role="img" aria-label="A three dimensional scene for the role shown" />;
}
