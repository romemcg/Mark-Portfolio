"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type StoryStep = { label: string; title: string; caption: string };

/** Shared player for illustrative explainers: steps, autoplay in view, replay, reduced-motion safe. */
export default function Stage({ title, steps, render, dur = 4600, durs, note, tabs, panel }: {
  title: string; steps: StoryStep[]; render: (step: number) => ReactNode; dur?: number; durs?: number[]; note?: string; tabs?: boolean; panel?: (step: number) => ReactNode;
}) {
  const [step, setStep] = useState(0);
  const [play, setPlay] = useState(false);
  const [reduced, setReduced] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(m.matches);
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current && !m.matches) { started.current = true; setPlay(true); }
      if (!e.isIntersecting) setPlay(false);
      else if (started.current) setPlay(true);
    }, { threshold: 0.45 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % steps.length), durs?.[step] ?? dur);
    return () => clearTimeout(t);
  }, [play, step, dur, durs, steps.length]);

  const s = steps[step];
  return (
    <figure ref={ref} className="stg m-0 overflow-hidden rounded-2xl border border-line/20 bg-[#F6F7FB] shadow-sm" aria-label={title}>
      <style>{`.stg svg *{transition-timing-function:cubic-bezier(.45,.05,.25,1)}@media (prefers-reduced-motion: reduce){.stg svg *{transition:none!important;animation:none!important}}`}</style>
      <div className="flex items-center justify-between border-b border-line/20 px-4 py-2.5 text-[11px] font-semibold tracking-[.14em] text-soft">
        <span>{title.toUpperCase()}</span><span>{String(step + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</span>
      </div>
      <div className="px-4 pt-4 sm:px-6">
        <p className="text-[11px] font-bold tracking-[.14em] text-accent">{String(step + 1).padStart(2, "0")} {s.label.toUpperCase()}</p>
        <h3 className="display mt-1 text-xl sm:text-2xl">{s.title}</h3>
      </div>
      <div className="px-2 sm:px-4"><div className={`${tabs ? "aspect-[4/3] sm:aspect-[16/9]" : "aspect-[16/9]"} w-full`}>{render(step)}</div></div>
      {tabs && (
        <div className="scene-tabs" role="group" aria-label="Explore the scene">
          {steps.map((x, i) => <button key={x.label} type="button" aria-pressed={i === step} onClick={() => { started.current = true; setPlay(false); setStep(i); }}>{x.label}</button>)}
        </div>
      )}
      {panel?.(step)}
      <div className="px-4 pb-4 sm:px-6">
        <p className="min-h-[3.2rem] max-w-2xl text-sm leading-relaxed text-ink/85 sm:text-base" aria-live="off">{s.caption}</p>
        <div className="mt-3 flex items-center gap-3">
          <button onClick={() => { started.current = true; setPlay((p) => !p); }} className="rounded-full border border-line/40 px-3 py-1.5 text-xs font-semibold hover:border-accent" aria-label={play ? "Pause animation" : "Play animation"}>{play ? "Pause" : "Play"}</button>
          <button onClick={() => { setStep(0); started.current = true; setPlay(true); }} className="rounded-full border border-line/40 px-3 py-1.5 text-xs font-semibold hover:border-accent" aria-label="Replay from the start">Replay</button>
          <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Steps">
            {steps.map((x, i) => (
              <button key={x.label} role="tab" aria-selected={i === step} aria-label={`Step ${i + 1}: ${x.label}`} onClick={() => { setPlay(false); setStep(i); }} className="group h-6 flex-1">
                <span className={`block h-1 rounded-full transition-colors ${i <= step ? "bg-accent" : "bg-line/50 group-hover:bg-line"}`} />
              </button>
            ))}
          </div>
        </div>
        <p className="mt-3 inline-block rounded-full border border-dashed border-line/60 px-3 py-1 text-[11px] font-semibold tracking-wide text-soft">{note ?? "ILLUSTRATIVE EXPLANATION. NOT A CLIENT ARCHITECTURE OR A VERIFIED DEPLOYMENT."}</p>
      </div>
      <ol className="sr-only">{steps.map((x) => <li key={x.label}>{x.title}. {x.caption}</li>)}</ol>
    </figure>
  );
}
