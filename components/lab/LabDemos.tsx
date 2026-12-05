"use client";
import { useState } from "react";

// All data below is synthetic and generated for demonstration. It describes no real client, fleet or asset.
const seeded = (n: number) => { const x = Math.sin(n * 91.73) * 43758.5453; return x - Math.floor(x); };

function Range({ label, value, set, min, max, step = 1, unit = "" }: { label: string; value: number; set: (v: number) => void; min: number; max: number; step?: number; unit?: string }) {
  return <label className="block text-sm"><span className="flex justify-between gap-3"><span>{label}</span><b className="mono text-accent">{value}{unit}</b></span><input type="range" className="mt-2 w-full accent-[rgb(var(--accent))]" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} /></label>;
}
const Stat = ({ v, l }: { v: string | number; l: string }) => <div className="rounded-2xl border border-line/10 bg-tint p-4"><p className="display text-2xl text-accent">{v}</p><p className="text-xs text-soft">{l}</p></div>;
const Notes = ({ product, tech, money }: { product: string; tech: string; money: string }) => (
  <dl className="mt-6 grid gap-4 border-t border-line/10 pt-5 text-sm md:grid-cols-3">
    {([["Product question", product], ["Technical constraint", tech], ["Commercial angle", money]] as const).map(([k, v]) => <div key={k}><dt className="mono text-[.68rem] uppercase tracking-widest text-accent">{k}</dt><dd className="mt-1.5 leading-relaxed text-soft">{v}</dd></div>)}
  </dl>
);

const cars = Array.from({ length: 8 }, (_, i) => ({ id: `DEMO ${101 + i}`, temp: Math.round(30 + seeded(i + 1) * 25), soc: Math.round(18 + seeded(i + 20) * 75), link: seeded(i + 40) > 0.15 }));
function Fleet() {
  const [limit, setLimit] = useState(45); const [low, setLow] = useState(35);
  const rows = cars.map((c) => ({ ...c, action: !c.link ? "Check connectivity" : c.temp >= limit ? "Inspect battery" : c.soc <= low ? "Route to charger" : "No action" }));
  return (<>
    <div className="grid gap-5 sm:grid-cols-2"><Range label="Battery temperature alert" value={limit} set={setLimit} min={35} max={55} unit="°C" /><Range label="Low charge alert" value={low} set={setLow} min={15} max={60} unit="%" /></div>
    <ul className="mt-5 grid gap-2 sm:grid-cols-2">{rows.map((r) => <li key={r.id} className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-sm ${r.action === "No action" ? "border-line/10" : "border-accent/60 bg-accent/10"}`}><span><b className="mono">{r.id}</b><span className="block text-xs text-soft">{r.link ? `${r.temp}°C · ${r.soc}% charge` : "No recent signal"}</span></span><span className="text-right text-xs font-semibold">{r.action}</span></li>)}</ul>
    <Notes product="Which alert deserves an operator's time? Every alert needs one clear next action." tech="Missing data is its own state. A silent vehicle must never read as healthy." money="Tighter thresholds buy earlier warning at the price of more unnecessary call outs." />
  </>);
}
function Iot() {
  const [every, setEvery] = useState(15); const [n, setN] = useState(200);
  const perDay = Math.round(1440 / every);
  const years = 2600 / (perDay * 0.025 + 0.12) / 365; // teaching model: mAh over assumed daily draw
  return (<>
    <div className="grid gap-5 sm:grid-cols-2"><Range label="Reporting interval" value={every} set={setEvery} min={5} max={120} step={5} unit=" min" /><Range label="Sensors deployed" value={n} set={setN} min={20} max={1000} step={20} /></div>
    <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3"><Stat v={(perDay * n).toLocaleString("en")} l="messages per day" /><Stat v={`${years.toFixed(1)} yrs`} l="estimated battery life" /><Stat v={Math.round(n / years)} l="battery swaps per year" /></div>
    <p className="mt-3 text-xs text-soft">Teaching model with assumed values: 2600 mAh cell, 0.025 mAh per message, 0.12 mAh daily idle draw.</p>
    <Notes product="How fresh does the reading need to be for someone to act on it?" tech="Radio use drives battery life, and long range networks limit how often a device may transmit." money="Reporting interval sets maintenance visits, which often cost more than the sensor." />
  </>);
}
const assets = Array.from({ length: 60 }, (_, i) => { const score = Math.round(seeded(i + 3) * 100); return { score, fails: seeded(i + 200) < (score / 100) ** 2 * 0.75 }; });
function Maint() {
  const [t, setT] = useState(60); const [visit, setVisit] = useState(300); const [fail, setFail] = useState(2000);
  const hit = assets.filter((a) => a.score >= t && a.fails).length, extra = assets.filter((a) => a.score >= t && !a.fails).length, miss = assets.filter((a) => a.score < t && a.fails).length;
  const cost = (hit + extra) * visit + miss * fail;
  return (<>
    <div className="grid gap-5 sm:grid-cols-3"><Range label="Inspect above risk score" value={t} set={setT} min={5} max={95} step={5} /><Range label="Cost per inspection (AED)" value={visit} set={setVisit} min={100} max={1000} step={50} /><Range label="Cost per missed failure (AED)" value={fail} set={setFail} min={500} max={6000} step={250} /></div>
    <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4"><Stat v={hit} l="failures caught" /><Stat v={miss} l="failures missed" /><Stat v={extra} l="unneeded visits" /><Stat v={`AED ${cost.toLocaleString("en")}`} l="modelled cost" /></div>
    <Notes product="The best threshold depends on what a miss costs, not on model accuracy alone." tech="A score needs trustworthy sensor history and recorded outcomes, or it cannot be checked." money="Compare against a simple inspection rule. If the model does not beat it, stop." />
  </>);
}
const backlog = [{ name: "Fault alerts with a next action", reach: 8, impact: 3, conf: 80, effort: 3 }, { name: "Executive dashboard", reach: 3, impact: 2, conf: 60, effort: 5 }, { name: "Self serve device onboarding", reach: 6, impact: 3, conf: 70, effort: 4 }, { name: "Dark mode for operator app", reach: 5, impact: 1, conf: 90, effort: 2 }];
function Priority() {
  const [items, setItems] = useState(backlog);
  const score = (b: (typeof backlog)[number]) => (b.reach * b.impact * b.conf) / 100 / b.effort;
  return (<>
    <p className="text-sm text-soft">Change confidence and effort and watch the order move. Score is reach × impact × confidence ÷ effort.</p>
    <ul className="mt-4 grid gap-3">{[...items].sort((a, b) => score(b) - score(a)).map((b, k) => { const up = (p: Partial<typeof b>) => setItems((x) => x.map((y) => (y.name === b.name ? { ...y, ...p } : y))); return (
      <li key={b.name} className="grid items-center gap-3 rounded-2xl border border-line/10 p-4 md:grid-cols-[1.4fr_1fr_1fr_auto]"><p className="font-semibold"><span className="mono mr-2 text-accent">{k + 1}</span>{b.name}</p><Range label="Confidence" value={b.conf} set={(v) => up({ conf: v })} min={10} max={100} step={10} unit="%" /><Range label="Effort" value={b.effort} set={(v) => up({ effort: v })} min={1} max={8} /><p className="display text-2xl text-accent">{score(b).toFixed(1)}</p></li>); })}</ul>
    <Notes product="A score starts the argument. Dependencies and commitments can still reorder it." tech="Effort estimates come from engineering, and low confidence is a reason to test first." money="Make the assumption behind each number visible before money is committed." />
  </>);
}
const demos = [["fleet", "Connected vehicles", Fleet], ["iot", "IoT design", Iot], ["maint", "Predictive maintenance", Maint], ["priority", "Prioritisation", Priority]] as const;
export function LabDemos() {
  const [on, setOn] = useState<string>("fleet");
  const [, title, Demo] = demos.find((d) => d[0] === on)!;
  return (<>
    <div role="group" aria-label="Choose a demonstration" className="flex flex-wrap gap-2">{demos.map(([id, label]) => <button key={id} type="button" aria-pressed={on === id} onClick={() => { setOn(id); window.va?.("event", { name: "lab_demo", data: { demo: id } }); }} className={`btn !min-h-0 !px-4 !py-2.5 !text-sm ${on === id ? "btn-accent" : "btn-ghost"}`}>{label}</button>)}</div>
    <div className="card mt-5 p-5 md:p-8"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="display text-2xl">{title}</h2><span className="chip !border-accent/60">Demonstration · synthetic data</span></div><Demo /></div>
  </>);
}
