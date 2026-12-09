"use client";
import Stage, { type StoryStep } from "./Stage";
import ThreeView from "./ThreeView";
import { WW_DUR } from "@/lib/story3d/scenes/wastewater";

const steps: StoryStep[] = [
  { label: "Underground", title: "A deep tunnel carries the city's flow", caption: "Beneath the streets, a large tunnel moves wastewater to a pumping station. Nobody can simply walk down and look." },
  { label: "Sensing", title: "Sensors watch the tunnel continuously", caption: "Level, flow, gas and structural sensors report through the access points to the surface." },
  { label: "Digital twin", title: "A live model mirrors the network", caption: "The twin places every reading on its section of the tunnel, so operators see the whole line at once." },
  { label: "Detection", title: "A rising level stands out", caption: "One section drifts from its normal pattern. The twin highlights it and correlates it with nearby sensors." },
  { label: "Decision", title: "Operators act before it overflows", caption: "The station increases pumping and a crew is sent to inspect. The decision comes from evidence, not a guess." },
];
const load = () => import("@/lib/story3d/scenes/wastewater").then((m) => m.wastewaterScene);

export default function WastewaterStory() {
  return <Stage title="Underground digital twin" steps={steps} durs={WW_DUR} render={(s) => (
    <div className="relative h-full w-full">
      <ThreeView load={load} step={s} label="Underground cutaway of a wastewater tunnel with sensors, a pumping station and a digital twin overlay" />
      <div className="pointer-events-none absolute bottom-3 right-3 hidden w-52 rounded-xl border border-white/70 bg-white/85 p-3 shadow-xl backdrop-blur sm:block">
        <p className="text-[10px] font-bold tracking-[.14em] text-soft">TWIN VIEW</p>
        <p className="mt-1 text-sm font-semibold">{s < 2 ? "Twin offline in this step" : s === 2 ? "All 17 segments normal" : s === 3 ? "Segment 11: level rising" : "Pumping increased, crew assigned"}</p>
        <p className="mt-1 text-[11px] text-soft">Illustrative values</p>
      </div>
    </div>
  )} />;
}
