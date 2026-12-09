"use client";
import Stage, { type StoryStep } from "./Stage";
import ThreeView from "./ThreeView";
import { CCC_DUR } from "@/lib/story3d/scenes/ccc";

const steps: StoryStep[] = [
  { label: "Detect", title: "Signals arrive from across the city", caption: "Alarms, sensors and cameras from many systems land in one operations room." },
  { label: "Correlate", title: "Related signals are grouped", caption: "A smoke alarm and a camera view in the same area belong to the same incident, so the operator sees one event." },
  { label: "Prioritise", title: "The list reorders by severity", caption: "Rules rank incidents by risk and by what is affected, so attention goes to the right one first." },
  { label: "Assign", title: "The nearest team is dispatched", caption: "The platform assigns a responder and tracks progress on the map." },
  { label: "Close", title: "The incident is resolved and recorded", caption: "The full timeline is kept for review, reporting and improvement." },
];
const load = () => import("@/lib/story3d/scenes/ccc").then((m) => m.cccScene);

export default function CccStory() {
  return <Stage title="Command and control centre" steps={steps} durs={CCC_DUR} render={(s) => (
    <div className="relative h-full w-full">
      <ThreeView load={load} step={s} label="Three dimensional operations room with a video wall showing a city map, camera feeds and a ranked incident list" />
      <div className="pointer-events-none absolute bottom-3 right-3 hidden w-56 rounded-xl border border-white/20 bg-[#0e1424]/90 p-3 text-white shadow-xl sm:block">
        <p className="text-[10px] font-bold tracking-[.14em] text-sky-300">OPERATOR VIEW</p>
        <p className="mt-1 text-sm font-semibold">{["Alarm received", "Two signals correlated", "Incident ranked first", "Responder assigned", "Incident closed"][s]}</p>
        <p className="mt-1 text-[11px] text-slate-300">Illustrative values</p>
      </div>
    </div>
  )} />;
}
