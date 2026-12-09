"use client";
import Stage, { type StoryStep } from "./Stage";
import ThreeView from "./ThreeView";
import { VILLA_DUR } from "@/lib/story3d/scenes/villa";

const steps: StoryStep[] = [
  { label: "Arrival", title: "The door recognises the resident", caption: "The smart lock authenticates the resident's phone and releases. The hub notes that someone is home." },
  { label: "Welcome", title: "Lights and curtains follow the room", caption: "An occupancy sensor sees movement. The hub runs a welcome scene: lights on, curtains set for daylight." },
  { label: "Comfort", title: "Cooling starts where people are", caption: "The thermostat and air conditioning respond to the occupied zone. The energy meter shows the extra load." },
  { label: "Leaving", title: "The home settles when nobody is in", caption: "When the last person leaves, the hub switches to an away scene and relocks the door." },
  { label: "Insight", title: "The resident sees the result", caption: "Energy use falls. The resident app shows the home's state and what changed." },
];
const load = () => import("@/lib/story3d/scenes/villa").then((m) => m.villaScene);
const scenes = ["Arrive", "Welcome", "Comfort", "Away", "Insight"];

export default function VillaStory() {
  return <Stage title="Smart villa" steps={steps} durs={VILLA_DUR} render={(s) => (
    <div className="relative h-full w-full">
      <ThreeView load={load} step={s} label="Three dimensional cutaway of a modern villa with smart lock, sensors, thermostat and energy meter" />
      <div className="pointer-events-none absolute bottom-3 right-3 hidden w-44 rounded-[1.6rem] border border-white/70 bg-white/85 p-3 shadow-xl backdrop-blur sm:block">
        <p className="text-[10px] font-bold tracking-[.14em] text-soft">RESIDENT APP</p>
        <p className="mt-1.5 text-sm font-semibold">{scenes[s]} scene</p>
        <ul className="mt-2 space-y-1 text-[11px]">{[["Door", s === 0 ? "Unlocking" : s === 3 || s === 4 ? "Locked" : "Unlocked"], ["Lights", s === 0 || s >= 3 ? "Off" : "On"], ["Climate", s === 2 ? "Cooling 24°" : s === 1 ? "Standby" : "Setback"]].map(([k, v]) => <li key={k} className="flex justify-between"><span className="text-soft">{k}</span><span className="font-semibold">{v}</span></li>)}</ul>
      </div>
    </div>
  )} />;
}
