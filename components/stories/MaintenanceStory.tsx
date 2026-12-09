"use client";
import Stage, { type StoryStep } from "./Stage";
import ThreeView from "./ThreeView";
import { MAINT_DUR } from "@/lib/story3d/scenes/maintenance";

const steps: StoryStep[] = [
  { label: "Healthy", title: "A pump runs as designed", caption: "A motor drives a pump through a coupling. The bearing hums at a steady, known level." },
  { label: "Sensing", title: "A sensor listens to the bearing", caption: "A small vibration sensor on the housing streams readings to a gateway and on to the platform." },
  { label: "Drift", title: "The pattern starts to change", caption: "The signal grows and gains spikes. Nothing has failed yet, but it no longer looks like the baseline." },
  { label: "Detection", title: "Analytics flags an anomaly", caption: "The platform compares live data with the asset's own history and raises an alert before an outage." },
  { label: "Decision", title: "A maintenance action is proposed", caption: "The alert becomes a work order, so the team inspects the bearing on a planned stop, not after a breakdown." },
];
const load = () => import("@/lib/story3d/scenes/maintenance").then((m) => m.maintenanceScene);

export default function MaintenanceStory() {
  return <Stage title="Predictive maintenance" steps={steps} durs={MAINT_DUR} render={(s) => (
    <div className="relative h-full w-full">
      <ThreeView load={load} step={s} label="Three dimensional motor and pump with a vibration sensor and live waveform that drifts into an anomaly" />
      <div className="pointer-events-none absolute bottom-3 right-3 hidden w-56 rounded-xl border border-white/70 bg-white/85 p-3 shadow-xl backdrop-blur sm:block">
        <p className="text-[10px] font-bold tracking-[.14em] text-soft">ASSET HEALTH</p>
        <p className="mt-1 text-sm font-semibold">Pump P-101, drive end bearing</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line/40"><div className={`h-full rounded-full transition-all duration-700 ${s < 2 ? "bg-emerald-500" : s === 2 ? "bg-amber-400" : "bg-red-500"}`} style={{ width: `${[12, 14, 45, 82, 82][s]}%` }} /></div>
        <p className="mt-2 text-[11px] text-soft">{["Normal operation", "Collecting baseline", "Drift from baseline", "Anomaly detected", "Work order drafted: inspect bearing"][s]}</p>
      </div>
    </div>
  )} />;
}
