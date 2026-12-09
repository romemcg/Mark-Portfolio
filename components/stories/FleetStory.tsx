"use client";
import Stage, { type StoryStep } from "./Stage";
import ThreeView from "./ThreeView";
import { FLEET_DUR } from "@/lib/story3d/scenes/fleet";

const steps: StoryStep[] = [
  { label: "Fleet", title: "Vehicles work across the city", caption: "Each vehicle follows its own route. Managers need to know where they are and how they are used." },
  { label: "Device", title: "A tracker sits inside the vehicle", caption: "A small unit with a SIM reads position and vehicle signals, then reports them." },
  { label: "Connectivity", title: "Cellular carries the data", caption: "The tracker connects through the mobile network to the fleet platform in the cloud." },
  { label: "Platform", title: "One view of every vehicle", caption: "Positions, trails and status come together so dispatch works from the same live picture." },
  { label: "Insight", title: "Events become actions", caption: "Idling, geofence breaches or harsh events raise alerts that feed reports and decisions." },
];
const load = () => import("@/lib/story3d/scenes/fleet").then((m) => m.fleetScene);

export default function FleetStory() {
  return <Stage title="Fleet and telematics" steps={steps} durs={FLEET_DUR} render={(s) => (
    <div className="relative h-full w-full">
      <ThreeView load={load} step={s} label="Three dimensional city map with delivery trucks, a tracker unit, a cell mast and a fleet dashboard" />
      <div className="pointer-events-none absolute bottom-3 right-3 hidden w-56 rounded-xl border border-white/70 bg-white/85 p-3 shadow-xl backdrop-blur sm:block">
        <p className="text-[10px] font-bold tracking-[.14em] text-soft">FLEET VIEW</p>
        <p className="mt-1 text-sm font-semibold">{["Vehicles on route", "Tracker reads position", "Data over cellular", "Live fleet picture", "Idle event flagged"][s]}</p>
        <p className="mt-1 text-[11px] text-soft">Illustrative values</p>
      </div>
    </div>
  )} />;
}
