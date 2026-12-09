"use client";
import Stage, { type StoryStep } from "./Stage";
import ThreeView from "./ThreeView";
import { TWIN_DUR } from "@/lib/story3d/scenes/twin";

const steps: StoryStep[] = [
  { label: "Building", title: "A mixed-use building runs many systems", caption: "Air conditioning, power, lifts, fire, access and CCTV each live in their own world." },
  { label: "Layers", title: "Open it up, floor by floor", caption: "The twin starts from the building model, then attaches the systems that serve every floor." },
  { label: "Live data", title: "Sensors and controllers stream in", caption: "Readings from building systems reach one platform instead of staying in separate consoles." },
  { label: "Insight", title: "The twin shows where it matters", caption: "Colour follows live conditions. One floor stands out against the others." },
  { label: "Action", title: "The operator sees it and acts", caption: "The alert links to the floor, the equipment and the right team, so the response is faster and recorded." },
];
const load = () => import("@/lib/story3d/scenes/twin").then((m) => m.twinScene);

export default function TwinStory() {
  return <Stage title="Building digital twin" steps={steps} durs={TWIN_DUR} render={(s) => (
    <div className="relative h-full w-full">
      <ThreeView load={load} step={s} label="Three dimensional mixed-use tower exploded floor by floor with live building data and a highlighted alert" />
      <div className="pointer-events-none absolute bottom-3 right-3 hidden w-56 rounded-xl border border-white/70 bg-white/85 p-3 shadow-xl backdrop-blur sm:block">
        <p className="text-[10px] font-bold tracking-[.14em] text-soft">TWIN VIEW</p>
        <p className="mt-1 text-sm font-semibold">{["Physical building", "Systems attached", "Live data connected", "Floor 10 stands out", "Alert linked to equipment"][s]}</p>
        <p className="mt-1 text-[11px] text-soft">Illustrative values</p>
      </div>
    </div>
  )} />;
}
