import Link from "next/link";
import { Reveal } from "@/components/Reveal";

// Opening of the LIKARO project page: the tension, then the chain a learner walks, shown with real screens.
const steps = [
  { img: "likaro-landing", title: "Place it", text: "Walk into Likha Tower and mount a sensor. A position that cannot work is rejected, and the studio says why.", caption: "Actual screen: the three ways to start." },
  { img: "likaro-twin", title: "Watch the data arrive", text: "Connect the gateway. The reading now belongs to the Meeting Room in the digital twin.", caption: "Actual screen: a mission step." },
  { img: "likaro-storm", title: "Break it, then decide", text: "A power cut meets heavy rain. You see what changed in the district and choose how to respond.", caption: "Actual screen: the storm scenario." },
];

export function LikaroHead() {
  return (
    <header className="dark-stage">
      <div className="wrap py-14 md:py-20">
        <Link href="/projects/" className="text-sm text-soft hover:text-accent">← All projects</Link>
        <p className="eyebrow mt-6">LIKARO · Personal product · In development</p>
        <h1 className="display mt-4 max-w-4xl text-[clamp(2.2rem,5.4vw,4.4rem)] leading-[1.04]">Learn connected systems by making them work, and breaking them.</h1>
        <p className="mt-5 max-w-2xl text-lg text-soft">IoT and digital twins are usually a diagram of boxes. You can remember the labels and still not know what happens when a device stops reporting.</p>
        <div className="work-media work-media-0 mt-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/projects/likaro-twin.webp" alt="LIKARO mission screen linking a meeting room sensor reading to the digital twin floor plan" width={1440} height={876} />
        </div>
      </div>
    </header>
  );
}

export function LikaroChain() {
  return (
    <section className="wrap max-w-5xl py-12">
      <p className="eyebrow">One mission, three moments</p>
      <ol className="mt-6 grid gap-14">
        {steps.map((s, i) => (
          <li key={s.title}>
            <Reveal>
              <div className={`grid items-center gap-6 ${i % 2 ? "md:grid-cols-[1.7fr_1fr] md:[&>figure]:order-first" : "md:grid-cols-[1fr_1.7fr]"}`}>
                <div><p className="mono text-sm text-accent">0{i + 1}</p><h2 className="display mt-1 text-3xl">{s.title}</h2><p className="mt-3 text-lg text-soft">{s.text}</p></div>
                <figure>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/img/projects/${s.img}.webp`} alt={s.caption} width={1440} height={876} loading="lazy" className="w-full rounded-2xl border border-line/10 shadow-xl" />
                  <figcaption className="mt-2 text-xs text-soft">{s.caption}</figcaption>
                </figure>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
      <p className="mt-10 text-lg text-soft">Try the same idea here. Place the sensor, then unplug the gateway.</p>
    </section>
  );
}
