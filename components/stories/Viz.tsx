"use client";
import dynamic from "next/dynamic";

const map = {
  hospitality: dynamic(() => import("./HotelStory"), { ssr: false, loading: () => <Ph /> }),
  home: dynamic(() => import("./VillaStory"), { ssr: false, loading: () => <Ph /> }),
  wastewater: dynamic(() => import("./WastewaterStory"), { ssr: false, loading: () => <Ph /> }),
  parking: dynamic(() => import("./ParkingStory"), { ssr: false, loading: () => <Ph /> }),
  twin: dynamic(() => import("./TwinStory"), { ssr: false, loading: () => <Ph /> }),
  ccc: dynamic(() => import("./CccStory"), { ssr: false, loading: () => <Ph /> }),
  fleet: dynamic(() => import("./FleetStory"), { ssr: false, loading: () => <Ph /> }),
  smt: dynamic(() => import("./SmtStory"), { ssr: false, loading: () => <Ph /> }),
  maintenance: dynamic(() => import("./MaintenanceStory"), { ssr: false, loading: () => <Ph /> }),
  "park-destination": dynamic(() => import("./SceneStory").then((m) => function Park() { return <m.default kind="park" />; }), { ssr: false, loading: () => <Ph /> }),
  "tunnel-network": dynamic(() => import("./SceneStory").then((m) => function Tunnel() { return <m.default kind="tunnelnet" />; }), { ssr: false, loading: () => <Ph /> }),
} as const;

function Ph() { return <div className="aspect-[16/10] w-full rounded-2xl bg-tint" aria-hidden />; }

export default function Viz({ kinds }: { kinds: string }) {
  const list = kinds.split(",").map((k) => k.trim()).filter((k): k is keyof typeof map => k in map);
  return <div className="mt-10 space-y-8">{list.map((k) => { const C = map[k]; return <C key={k} />; })}</div>;
}
