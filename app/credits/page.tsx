import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Credits", description: "Attribution for third party 3D models and image sources used on this site.", alternates: { canonical: "/credits/" } };

const models = [
  { name: "Car Concept", use: "Vehicles in the smart parking scene", credit: "Khronos glTF Sample Assets (Wayfair, LLC and contributors)", licence: "CC BY 4.0" },
  { name: "Glam Velvet Sofa", use: "Villa interior", credit: "Eric Chadwick, Khronos glTF Sample Assets (Wayfair product model)", licence: "CC BY 4.0" },
  { name: "Sheen Chair", use: "Villa interior", credit: "Khronos glTF Sample Assets (Wayfair, LLC and contributors)", licence: "CC BY 4.0" },
  { name: "Cesium Milk Truck", use: "Fleet telematics scene", credit: "Cesium, donated for glTF testing", licence: "CC BY 4.0" },
];

export default function Credits() {
  return (
    <>
      <PageHeader eyebrow="Credits" title="Third party assets." intro="Models were optimised and recoloured for these scenes. All scenes are illustrative and are not project footage." />
      <section className="wrap py-8">
        <h2 className="display text-2xl">3D models</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-tint"><tr><th className="p-3">Model</th><th className="p-3">Used for</th><th className="p-3">Credit</th><th className="p-3">Licence</th></tr></thead>
            <tbody>{models.map((m) => (<tr key={m.name} className="border-t border-line"><td className="p-3 font-medium">{m.name}</td><td className="p-3">{m.use}</td><td className="p-3">{m.credit}</td><td className="p-3">{m.licence}</td></tr>))}</tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-soft">Licence text: creativecommons.org/licenses/by/4.0. Changes made: mesh and texture optimisation, material recolouring, scaling.</p>
        <h2 className="display mt-10 text-2xl">Project images</h2>
        <p className="mt-3 max-w-2xl text-soft">Client and site images on project pages are supplied by the site owner from own work and client materials. Where a source has not been independently verified, treat the image as illustrative. All other scenes, diagrams and software interfaces are original illustrations.</p>
      </section>
    </>
  );
}
