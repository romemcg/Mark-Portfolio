"use client";
import { useEffect, useRef } from "react";
import Stage, { type StoryStep } from "./Stage";

/** One 3D scene the reader can step through and turn. Draws only while on screen; a still frame when motion is reduced. */
function SceneCanvas({ kind, step, label }: { kind: string; step: number; label: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const at = useRef(step); at.current = step;
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    const el = wrap.current!; let dead = false, seen = false, raf = 0, built = false, stop = () => {};
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) return; if (!built) void build(); else redraw.current(); }, { rootMargin: "150px" });
    async function build() {
      built = true;
      const [THREE, { buildScene, stageFor }] = await Promise.all([import("three"), import("@/lib/scenes")]);
      await document.fonts.ready;
      if (dead) return;
      let gl: InstanceType<typeof THREE.WebGLRenderer>;
      try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { el.textContent = "3D view unavailable on this device. The steps below still explain the sequence."; return; }
      gl.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
      gl.domElement.setAttribute("role", "img"); gl.domElement.setAttribute("aria-label", label);
      el.appendChild(gl.domElement);
      const scene = new THREE.Scene(), view = stageFor(THREE, scene, gl), world = buildScene(THREE, kind);
      scene.add(world.root);
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let turn = 0.08, down: number | null = null, clock = 0, before = 0;
      const draw = (now: number) => {
        raf = 0;
        clock += before ? Math.min(0.05, (now - before) / 1000) : 0; before = now;
        world.update(still ? 3 : clock, at.current);
        const w = el.clientWidth, h = el.clientHeight;
        if (gl.domElement.width !== Math.floor(w * gl.getPixelRatio()) || gl.domElement.height !== Math.floor(h * gl.getPixelRatio())) gl.setSize(w, h);
        const cam = view(w / h, turn + (down === null && !still ? Math.sin(clock * 0.25) * 0.08 : 0));
        gl.render(scene, cam);
        if (seen && !still) raf = requestAnimationFrame(draw); else before = 0;
      };
      redraw.current = () => { if (!raf) raf = requestAnimationFrame(draw); };
      // drag sideways to turn the model; vertical swipes still scroll the page
      const press = (e: PointerEvent) => { down = e.clientX; el.setPointerCapture(e.pointerId); };
      const move = (e: PointerEvent) => { if (down === null) return; turn = Math.max(-0.7, Math.min(0.7, turn - (e.clientX - down) / 260)); down = e.clientX; redraw.current(); };
      const lift = () => { down = null; };
      el.addEventListener("pointerdown", press); el.addEventListener("pointermove", move); el.addEventListener("pointerup", lift); el.addEventListener("pointercancel", lift);
      stop = () => { el.removeEventListener("pointerdown", press); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", lift); el.removeEventListener("pointercancel", lift); gl.dispose(); gl.forceContextLoss(); gl.domElement.remove(); };
      redraw.current();
    }
    io.observe(el);
    const resize = () => redraw.current(); window.addEventListener("resize", resize);
    return () => { dead = true; io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("resize", resize); stop(); };
  }, [kind, label]);
  useEffect(() => { redraw.current(); }, [step]);
  return <div ref={wrap} className="scene-canvas" />;
}

type Step = StoryStep & { rows: [string, string][] };
const stories: Record<string, { title: string; label: string; note: string; steps: Step[] }> = {
  park: {
    title: "A fictional tourist park",
    label: "Miniature 3D tourist park with a coaster, a wheel, a carousel, a maintenance workshop and an operations view",
    note: "FICTIONAL PARK. SAMPLE READINGS AND SIMULATED EVENTS. NOT A REAL SITE OR DEPLOYMENT.",
    steps: [
      { label: "Attraction", title: "Visitors, rides and facilities", caption: "A destination is a set of attractions and facilities that visitors move between. Here a coaster is running as normal.", rows: [["Coaster", "Running"], ["Queue", "Normal"], ["Alerts", "None"]] },
      { label: "Signals", title: "Equipment sends signals", caption: "Operational data from the attraction feeds a shared view, alongside facilities and maintenance teams.", rows: [["Vibration", "2.1 mm/s"], ["Motor temp", "54 °C"], ["Source", "Sample data"]] },
      { label: "Alert", title: "A maintenance alert is raised", caption: "A reading moves away from its usual pattern. In a predictive maintenance use case, this is the moment to act early.", rows: [["Vibration", "4.8 mm/s"], ["Status", "Simulated alert"], ["Asset", "Coaster lift"]] },
      { label: "Operations", title: "Staff see the visitor effect", caption: "The operations view shows the issue together with what it means for visitors, so staff can decide what needs attention.", rows: [["Affected", "Coaster queue"], ["Priority", "Inspect today"], ["Owner", "Duty manager"]] },
      { label: "Response", title: "The team responds", caption: "In this simulation the train is held and a technician is sent to the ride.", rows: [["Ride", "Held"], ["Team", "Assigned"], ["Event", "Simulated"]] },
    ],
  },
  tunnelnet: {
    title: "A conceptual tunnel twin",
    label: "Cutaway 3D tunnel network with a surface map, underground sections, monitoring points and an operations panel",
    note: "CONCEPT WITH SIMULATED DATA. NO INSTALLED SENSORS OR LIVE INTEGRATIONS ARE SHOWN.",
    steps: [
      { label: "Network", title: "One view of what is underground", caption: "A surface map sits over the underground sections, so a tunnel can be related to what is above it.", rows: [["Sections", "3 (sample)"], ["View", "Surface and below"], ["Status", "Concept"]] },
      { label: "Monitoring", title: "Monitoring points report conditions", caption: "In the concept, infrastructure and operational information come together in an operations panel.", rows: [["Points", "6 (sample)"], ["Flow", "Simulated"], ["Alerts", "None"]] },
      { label: "Detection", title: "An anomaly appears", caption: "A simulated reading in one section stands apart from the others.", rows: [["Section", "A"], ["Signal", "Level change"], ["Event", "Simulated"]] },
      { label: "Location", title: "The anomaly is located", caption: "The same point is marked on the underground section and on the surface map.", rows: [["Section", "A"], ["Nearest access", "Shaft 1"], ["Map", "Pinned"]] },
      { label: "Review", title: "An operator reviews the response", caption: "The operator looks at the location and compares possible responses before acting.", rows: [["Option 1", "Inspect"], ["Option 2", "Keep monitoring"], ["Decision", "Operator"]] },
    ],
  },
};

export default function SceneStory({ kind }: { kind: "park" | "tunnelnet" }) {
  const it = stories[kind];
  return (
    <Stage title={it.title} steps={it.steps} dur={5200} note={it.note} tabs
      render={(s) => <SceneCanvas kind={kind} step={s} label={it.label} />}
      panel={(s) => <dl className="scene-panel">{it.steps[s].rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>} />
  );
}
