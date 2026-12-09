"use client";
import Stage, { type StoryStep } from "./Stage";
import ThreeView from "./ThreeView";
import { HOTEL_DUR } from "@/lib/story3d/scenes/hotel";

const steps: StoryStep[] = [
  { label: "Request", title: "A guest asks for towels", caption: "The request leaves the guest's phone and reaches the hotel's operations platform." },
  { label: "Dispatch", title: "A robot is assigned and loaded", caption: "The platform picks a charged robot. It collects the item and follows its stored map." },
  { label: "Elevator", title: "It rides the elevator by itself", caption: "The elevator controller is integrated, so the platform calls the car and holds the doors." },
  { label: "Delivery", title: "Door to door on floor two", caption: "The guest takes the item. The delivery is logged against the request." },
  { label: "Return", title: "Back down to recharge", caption: "The robot returns to its dock. Staff see a closed ticket, not a phone call." },
];
const load = () => import("@/lib/story3d/scenes/hotel").then((m) => m.hotelScene);
const rows = [["Request", "Room 204, extra towels"], ["Task", "Robot R-02 assigned"], ["Elevator", "Car called, doors held"], ["Delivery", "Handed to guest"], ["Ticket", "Closed, robot docked"]];

export default function HotelStory() {
  return <Stage title="Hotel service robot" steps={steps} durs={HOTEL_DUR} render={(s) => (
    <div className="relative h-full w-full">
      <ThreeView load={load} step={s} label="Three dimensional cutaway of a hotel with a delivery robot, elevator and rooftop gateway" />
      <div className="pointer-events-none absolute bottom-3 right-3 hidden w-52 rounded-xl border border-white/60 bg-white/80 p-3 shadow-lg backdrop-blur sm:block">
        <p className="text-[10px] font-bold tracking-[.14em] text-soft">OPERATIONS PLATFORM</p>
        <ul className="mt-2 space-y-1.5">{rows.map(([k, v], i) => (
          <li key={k} className={`flex items-center gap-2 text-[11px] transition-opacity ${i <= s ? "opacity-100" : "opacity-30"}`}>
            <span className={`h-2 w-2 rounded-full ${i === s ? "bg-accent" : "bg-emerald-500"}`} /><span className="font-semibold">{k}</span><span className="truncate text-soft">{v}</span>
          </li>))}</ul>
      </div>
    </div>
  )} />;
}
