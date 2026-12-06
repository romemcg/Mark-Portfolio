"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { identity } from "@/content/data";
import { Portrait } from "@/components/Portrait";
import { proof } from "@/content/recruiting";

// data-twin-line marks the text the 3D layer gently clears a soft pocket behind (lib/twin/ink.ts).
function HeroText({ i }: { i: number }) {
  return (
    <>
      <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }} className="display mt-6 text-[clamp(2.9rem,8vw,5.6rem)] !leading-none" data-twin-line="">
        Hi, I&apos;m Mark.
        <span className="relative mt-1 block h-[1em] overflow-hidden lg:h-[.95em]" aria-live="off">
          <AnimatePresence mode="wait">
            <motion.span key={i} initial={{ opacity: 0, y: "60%" }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: "-60%" }} transition={{ duration: 0.4 }} className="grad absolute inset-x-0 top-0 block whitespace-nowrap pb-2 text-[clamp(1.7rem,7vw,2.6rem)] sm:text-[.72em] lg:text-[.64em]" data-twin-line="">{identity[i]}</motion.span>
          </AnimatePresence>
        </span>
      </motion.h1>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-soft lg:mx-0" data-twin-line="">
        I turn connected technology into products people use: AIoT platforms, digital twins and smart city programmes, from requirements through testing to adoption.
      </motion.p>
    </>
  );
}

export function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % identity.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="relative" data-twin-ambient="">
      <div aria-hidden className="gridlines" />
      <div className="wrap relative grid items-center gap-8 pb-14 pt-6 sm:pt-10 lg:grid-cols-[1.35fr_1fr] lg:pb-20 lg:pt-20">
        <div className="panel panel-hero text-center lg:text-left"><span aria-hidden className="scanline" />
          <p className="eyebrow rise">Technical Product Manager · UAE</p>
          <div className="relative flow-root"><HeroText i={i} /></div>
          <div className="rise mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start" style={{ animationDelay: ".35s" }}>
            <Link href="/projects/" className="btn btn-accent !px-6 !py-3.5">Explore my work <span aria-hidden>→</span></Link>
            <Link href="/recruiter/" className="btn btn-ghost !px-6 !py-3.5">Hiring? 60 second view</Link>
            <a href="/Mark-Gomez-CV.pdf" download className="px-2 py-2 text-sm text-soft underline decoration-accent underline-offset-4 hover:text-accent">Download CV</a>
          </div>
          <dl className="rise mx-auto mt-8 grid max-w-xl grid-cols-3 gap-3 lg:mx-0" style={{ animationDelay: ".42s" }} data-twin-line="">
            {proof.map((p) => <div key={p.value} className="border-l-2 border-accent/60 pl-3 text-left"><dt className="display text-xl sm:text-2xl">{p.value}</dt><dd className="text-[.7rem] leading-snug text-soft">{p.label}, {p.where}</dd></div>)}
          </dl>
        </div>
        <div className="rise order-first mx-auto w-full max-w-sm lg:order-none" style={{ animationDelay: ".2s" }}>
          <Portrait />
          <div className="mt-9 text-center">
            <p className="display text-2xl">Mark Jerome Gomez</p>
            <p className="mt-1 text-sm text-soft">Engineer by training, product leader by practice</p>
            <p className="mono mt-3 text-[.68rem] uppercase tracking-wider text-soft">~6 yrs · MBA with Distinction · Licensed ECE</p>
          </div>
        </div>
      </div>
    </section>
  );
}
