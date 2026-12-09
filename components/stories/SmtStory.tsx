"use client";
import Stage, { type StoryStep } from "./Stage";
import ThreeView from "./ThreeView";
import { SMT_DUR } from "@/lib/story3d/scenes/smt";

const steps: StoryStep[] = [
  { label: "Line", title: "A surface-mount line builds boards", caption: "Boards travel one station to the next: print, place, melt, inspect. Small errors early become defects later." },
  { label: "Place", title: "Paste is printed, parts are placed", caption: "A stencil prints solder paste, then a fast placement head sets components onto the pads." },
  { label: "Reflow", title: "The oven melts the solder", caption: "Heat zones follow a profile so joints form without damaging parts. The profile is a controlled recipe." },
  { label: "Inspect", title: "A camera checks every board", caption: "Optical inspection compares each board with the expected image and flags the ones that differ." },
  { label: "Improve", title: "Data points to the root cause", caption: "Defect data is traced back to the process step behind it, so engineers fix the cause, not the symptom." },
];
const load = () => import("@/lib/story3d/scenes/smt").then((m) => m.smtScene);

export default function SmtStory() {
  return <Stage title="Electronics manufacturing" steps={steps} durs={SMT_DUR} render={(s) => (
    <div className="relative h-full w-full">
      <ThreeView load={load} step={s} label="Three dimensional surface-mount production line with printer, placement machine, reflow oven and optical inspection" />
      <div className="pointer-events-none absolute bottom-3 right-3 hidden w-56 rounded-xl border border-white/70 bg-white/85 p-3 shadow-xl backdrop-blur sm:block">
        <p className="text-[10px] font-bold tracking-[.14em] text-soft">PROCESS VIEW</p>
        <p className="mt-1 text-sm font-semibold">{["Line running", "Print and placement", "Reflow profile", "Optical inspection", "Root cause analysis"][s]}</p>
        <p className="mt-1 text-[11px] text-soft">Illustrative, no real yields</p>
      </div>
    </div>
  )} />;
}
