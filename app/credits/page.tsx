import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Credits", description: "Attribution for third party 3D models and image sources used on this site.", alternates: { canonical: "/credits/" } };

const models = [
  { name: "Car Concept", use: "Vehicles in the smart parking scene", credit: "© 2024 Darmstadt Graphics Group GmbH. Model and textures by Eric Chadwick. Khronos glTF Sample Assets.", licence: "CC BY 4.0" },
  { name: "Glam Velvet Sofa", use: "Villa interior", credit: "© 2021 Wayfair, LLC. Eric Chadwick. Khronos glTF Sample Assets.", licence: "CC BY 4.0" },
  { name: "Sheen Chair", use: "Villa interior", credit: "© 2020 Wayfair, LLC. Eric Chadwick. Khronos glTF Sample Assets.", licence: "CC0 1.0 (credit given as courtesy)" },
  { name: "Cesium Milk Truck", use: "Fleet telematics scene", credit: "© 2017 Cesium. Khronos glTF Sample Assets.", licence: "CC BY 4.0" },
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
        <h2 className="display mt-10 text-2xl">Film and sound</h2>
        <p className="mt-3 text-soft">The factory to smart city sequence uses still frames from the Connected Intelligence film, which was supplied for this site and is edited from stock footage. The footage is illustrative and does not show any employer site. Site sound effects are original and generated in the browser.</p>
        <h2 className="display mt-10 text-2xl">Images</h2>
        <p className="mt-3 max-w-2xl text-soft">The robot illustration is an original drawing. The photographs below show places and equipment related to the work; they are not company material. Other pictures for company work and concepts are still frames from the stock edited film. Screenshots of my own products are my own work. No client confidential material is shown.</p>
        <ul className="mt-4 max-w-2xl list-disc pl-5 text-soft">
          <li><a className="underline" href="https://commons.wikimedia.org/wiki/File:Al_Raha_Beach,_Abu_Dhabi.jpg">Al Raha Beach, Abu Dhabi</a> by Oleg Yunakov, CC BY-SA 4.0, resized and cropped.</li>
          <li><a className="underline" href="https://commons.wikimedia.org/wiki/File:9854Batino,_Calamba_City_03.jpg">Industrial park entrance, Batino, Calamba</a> by Judgefloro, CC0 1.0. It is not a Samsung facility.</li>
          <li><a className="underline" href="https://commons.wikimedia.org/wiki/File:2018-08-31_-_LoRaWan_Gateway_HoernCampus_Kiel.jpg">LoRaWAN gateway, Kiel</a> by Fabian Horst, CC BY-SA 4.0, resized and cropped. It is not a Disrupt-X installation.</li>
          <li><a className="underline" href="https://commons.wikimedia.org/wiki/File:Masdar_City_in_March_2022_01.jpg">Masdar City</a> by Renek78, CC BY-SA 4.0, resized and cropped.</li>
          <li><a className="underline" href="https://commons.wikimedia.org/wiki/File:Dining_District,_Al_Ghurair_Center_%5E1_-_Flickr_-_Abubakr_Saeed.jpg">Dining District, Al Ghurair Centre</a> by Abubakr Saeed, CC BY 2.0, resized and cropped.</li>
        </ul>
      </section>
    </>
  );
}
