"use client";
import { useEffect, useRef } from "react";
import { buildScene } from "@/lib/scenes";

// A 3D stage for the career: a turning disc with the employer's name raised in front of the work done there.
// The intro is a figure made of thousands of dots; each role is its own animated scene (lib/scenes.js).
type Stop = { name: string; scene?: string };
const stops: Stop[] = [
  { name: "MARK" },
  { name: "SAMSUNG", scene: "samsung" },
  { name: "DISRUPT-X", scene: "disruptx" },
  { name: "ALDAR", scene: "aldar" },
  { name: "TERMINUS", scene: "terminus" },
  { name: "NORTHMARK", scene: "northmark" },
];
const figure = "/img/mark-cutout.webp";

export function CareerStage({ at }: { at: number }) {
  const box = useRef<HTMLDivElement>(null), want = useRef(at);
  want.current = at;
  useEffect(() => {
    const el = box.current!; let dead = false, stop = () => {};
    Promise.all([import("three"), import("three/examples/jsm/loaders/FontLoader.js"), import("three/examples/jsm/geometries/TextGeometry.js")]).then(async ([THREE, { FontLoader }, { TextGeometry }]) => {
      if (dead) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const N = innerWidth < 900 ? 22000 : 52000;
      let gl: InstanceType<typeof THREE.WebGLRenderer>;
      try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { el.innerHTML = '<img src="/img/mark-cutout.webp" alt="" style="height:100%;margin:auto;object-fit:contain">'; return; }
      gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); el.appendChild(gl.domElement);
      const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

      // one picture becomes one cloud: position and tone come from its pixels, depth from its shape
      type Cloud = { p: Float32Array; l: Float32Array };
      const cache = new Map<string, Promise<Cloud>>();
      const cloud = (src: string) => cache.get(src) ?? cache.set(src, new Promise<Cloud>((done, fail) => {
        const img = new Image();
        img.onload = () => {
          const w = 560, h = Math.round((w * (img.naturalHeight || 1)) / (img.naturalWidth || 1)) || 560;
          const c = document.createElement("canvas"); c.width = w; c.height = h;
          const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(img, 0, 0, w, h);
          const d = x.getImageData(0, 0, w, h).data, hit: number[] = [];
          const bg = d[3] > 250 ? [d[0], d[1], d[2]] : null;
          let x0 = w, x1 = 0, y0 = h, y1 = 0;
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            const k = (j * w + i) * 4;
            if (d[k + 3] < 215 || (bg && Math.abs(d[k] - bg[0]) + Math.abs(d[k + 1] - bg[1]) + Math.abs(d[k + 2] - bg[2]) < 34)) continue;
            hit.push(k / 4); x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j);
          }
          const tall = y1 - y0 > (x1 - x0) * 1.5, scale = Math.min(5.6 / (x1 - x0), 3.7 / (y1 - y0));
          const p = new Float32Array(N * 3), l = new Float32Array(N);
          for (let n = 0; n < N; n++) {
            const q = hit[(Math.random() * hit.length) | 0], i = q % w, j = (q / w) | 0, k = q * 4;
            const u = (i - (x0 + x1) / 2) / ((x1 - x0) / 2), v = (j - y0) / (y1 - y0);
            const lum = (0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]) / 255;
            const z = tall ? Math.sqrt(Math.max(0, 1 - u * u)) * 0.45 + lum * 0.18 : (v - 0.5) * 1.5 + lum * 0.22;
            p.set([(i - (x0 + x1) / 2) * scale + (Math.random() - 0.5) * scale, (y1 - j) * scale + (Math.random() - 0.5) * scale, z], n * 3);
            l[n] = lum;
          }
          done({ p, l });
        };
        img.onerror = fail; img.src = src;
      })).get(src)!;

      const geo = new THREE.BufferGeometry(), from = new Float32Array(N * 3), to = new Float32Array(N * 3), tone = new Float32Array(N), next = new Float32Array(N), seed = new Float32Array(N);
      for (let i = 0; i < N; i++) { from.set([(Math.random() - 0.5) * 12, Math.random() * 6 - 1, (Math.random() - 0.5) * 6], i * 3); seed[i] = Math.random(); }
      to.set(from);
      geo.setAttribute("position", new THREE.BufferAttribute(from, 3)); geo.setAttribute("to", new THREE.BufferAttribute(to, 3));
      geo.setAttribute("was", new THREE.BufferAttribute(tone, 1)); geo.setAttribute("now", new THREE.BufferAttribute(next, 1)); geo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
      const U = { m: { value: 1 }, t: { value: 0 }, px: { value: 1 }, dark: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, pale: { value: new THREE.Color() } };
      const dots = new THREE.Points(geo, new THREE.ShaderMaterial({
        uniforms: U,
        vertexShader: `attribute vec3 to;attribute float was,now,seed;uniform float m,t,px;varying float l;
void main(){float k=clamp(m*1.6-seed*.6,0.,1.);k=k*k*(3.-2.*k);vec3 p=mix(position,to,k);float s=sin(k*3.14159);p+=s*vec3(sin(seed*40.),cos(seed*71.),sin(seed*93.))*.9;
p+=.006*vec3(sin(t*1.7+seed*60.),cos(t*1.3+seed*80.),sin(t+seed*50.));vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.5+seed*.9)*px*11./-mv.z;l=mix(was,now,k);}`,
        fragmentShader: `uniform vec3 dark,mid,pale;varying float l;void main(){if(length(gl_PointCoord-.5)>.5)discard;vec3 c=l<.5?mix(dark,mid,smoothstep(.05,.5,l)):mix(mid,pale,smoothstep(.5,.98,l));gl_FragColor=vec4(c,1.);}`,
      }));
      dots.frustumCulled = false; dots.position.y = -0.95; scene.add(dots);

      // the disc, its ring, and the room behind
      const hemi = new THREE.HemisphereLight(0xffffff, 0x223366, 1.7), sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(3, 6, 5); scene.add(hemi, sun);
      const stage = new THREE.Group(); stage.position.y = -1.35; scene.add(stage);
      const discM = new THREE.MeshStandardMaterial({ roughness: 0.5 }), disc = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 0.22, 96), discM); stage.add(disc);
      const ringM = new THREE.MeshBasicMaterial(), ring = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.012, 8, 120), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; stage.add(ring);
      const gridM = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.16 });
      { const v: number[] = [], L = (...a: number[]) => v.push(...a);
        for (let i = -8; i <= 8; i += 1.6) { L(i, -1.6, -6, i, -1.6, 4); L(i, -1.6, -6, i, 5, -6); }
        for (let z = -6; z <= 4; z += 1.6) L(-8, -1.6, z, 8, -1.6, z);
        for (let y = -1.6; y <= 5; y += 1.6) L(-8, y, -6, 8, y, -6);
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); scene.add(new THREE.LineSegments(g, gridM)); }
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
        U.dark.value.set(night ? 0x2f6fe0 : 0x07132e); U.mid.value.set(night ? 0x78acff : 0x1d5fd0); U.pale.value.set(night ? 0xffffff : 0x86b4ff);
        discM.color.set(night ? 0x14264d : 0xdbe6fa); ringM.color.set(night ? 0x60a5fa : 0x1d5fd0); gridM.color.set(night ? 0x94b8ff : 0x1d5fd0);
        face.color.set(night ? 0xffffff : 0x1d5fd0); side.color.set(night ? 0x2f7bff : 0x0b2a78);
      };
      paint();
      const theme = new MutationObserver(paint); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      type Built = ReturnType<typeof buildScene>;
      const built = new Map<string, Built>();
      const sceneFor = (kind: string) => built.get(kind) ?? built.set(kind, (() => { const b = buildScene(THREE, kind, { floor: false }); b.root.visible = false; scene.add(b.root); return b; })()).get(kind)!;
      let high = 0; // 0 looks straight at the figure, 1 looks down on a scene

      let shown = "", cur = -1, since = 0;
      const morph = (src: string) => {
        if (src === shown) return; shown = src;
        cloud(src).then((c) => {
          if (dead || shown !== src) return;
          const m = U.m.value;
          for (let i = 0; i < N; i++) {
            let k = Math.min(1, Math.max(0, m * 1.6 - seed[i] * 0.6)); k = k * k * (3 - 2 * k);
            for (let a = 0; a < 3; a++) { const q = i * 3 + a; from[q] += (to[q] - from[q]) * k; }
            tone[i] += (next[i] - tone[i]) * k;
          }
          to.set(c.p); next.set(c.l);
          for (const n of ["position", "to", "was", "now"]) geo.attributes[n].needsUpdate = true;
          U.m.value = still ? 1 : 0;
        }).catch(() => {});
      };

      let W = 0, H = 0;
      const size = () => { W = el.clientWidth; H = el.clientHeight; if (!W || !H) return; gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); U.px.value = (gl.getPixelRatio() * H) / 700; };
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
          if (kind) sceneFor(kind).root.visible = true; else morph(figure);
          dots.visible = !kind;
        }
        since += dt;
        U.t.value = t; U.m.value = Math.min(1, U.m.value + dt * 0.85);
        dots.rotation.y = still ? 0 : Math.sin(t * 0.5) * 0.28 + mx * 0.3;
        stage.rotation.y = still ? 0 : Math.sin(t * 0.35) * 0.1 + mx * 0.08;
        high += ((kind ? 1 : 0) - high) * (still ? 1 : Math.min(1, dt * 4));
        if (kind) {
          const b = sceneFor(kind), k = still ? 1 : Math.min(1, since / 0.8), e = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
          b.update(still ? 3 : t);
          b.root.scale.setScalar(Math.max(0.001, 0.72 * e)); b.root.position.set(0, -1.22, -0.25);
          b.root.rotation.y = stage.rotation.y + (still ? 0 : Math.sin(t * 0.4) * 0.14);
        }
        const fit = Math.max(cam.aspect > 1.2 ? 1 + high * 0.16 : 1, (1.15 - high * 0.13) / Math.max(0.4, cam.aspect));
        cam.position.set(mx * 0.5, (1.25 + high * 4.1 - my * 0.25) * fit, (11.2 - high * 1.9) * fit); cam.lookAt(0, 0.35 - high * (cam.aspect > 1.2 ? 0.6 : 0.15), 0);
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
