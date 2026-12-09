"use client";
import Stage, { type StoryStep } from "./Stage";
import ThreeView from "./ThreeView";
import { PARK_DUR } from "@/lib/story3d/scenes/parking";

const steps: StoryStep[] = [
  { label: "Arrival", title: "A car approaches the entrance", caption: "Nothing is pressed, scanned or handed over. The lane is watched by a camera." },
  { label: "Recognition", title: "The camera reads the plate", caption: "ANPR turns the image into a plate number, and the platform checks it against permits and rules." },
  { label: "Access", title: "The barrier responds", caption: "The decision travels back to the barrier controller. The arm lifts and the car drives through." },
  { label: "Occupancy", title: "The bay sensor changes state", caption: "The bay sensor turns red. Within moments the entrance sign shows one space fewer." },
  { label: "Return", title: "The resident finds the car later", caption: "The platform remembers where the car is parked, so the resident app can guide them back." },
];
const load = () => import("@/lib/story3d/scenes/parking").then((m) => m.parkingScene);

export default function ParkingStory() {
  return <Stage title="Smart parking" steps={steps} durs={PARK_DUR} render={(s) => (
    <div className="relative h-full w-full">
      <ThreeView load={load} step={s} label="Three dimensional car park with an ANPR camera, barrier, bay sensors and entrance availability sign" />
      <div className="pointer-events-none absolute bottom-3 right-3 hidden w-48 rounded-[1.4rem] border border-white/70 bg-white/85 p-3 shadow-xl backdrop-blur sm:block">
        <p className="text-[10px] font-bold tracking-[.14em] text-soft">PARKING APP</p>
        {s < 3 ? (<><p className="mt-1.5 text-3xl font-semibold text-emerald-600">7</p><p className="text-[11px] text-soft">spaces available, Level P1</p></>) : s === 3 ? (<><p className="mt-1.5 text-3xl font-semibold text-emerald-600">6</p><p className="text-[11px] text-soft">spaces available, Level P1</p></>) : (<><p className="mt-1.5 text-sm font-semibold">Your car is in bay B3</p><p className="text-[11px] text-soft">Guidance on, 2 minute walk</p></>)}
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line/40"><div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${s < 3 ? 50 : 57}%` }} /></div>
      </div>
    </div>
  )} />;
}
