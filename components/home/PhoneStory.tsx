"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { recommendations } from "@/content/data";
import { items } from "@/components/film/ProjectGallery";
import { layers } from "@/components/home/PlatformStack";
import { proof } from "@/content/recruiting";
import { CountUp } from "@/components/CountUp";
import { twoTone } from "@/components/home/VoiceStages";
import { Statement } from "@/components/film/Statement";
import { useScrollProgress } from "@/components/film/useScrollProgress";

/* eslint-disable @next/next/no-img-element */
// The phone story: scrolling drives each scene. Wider screens keep their own layout.

// The photo on the first screen is the same one that zooms in, closes into a circle and turns into the robot version.
// It sits inside the opening's pinned screen and starts exactly where that screen's figure stands.
export function Lens() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!, pin = el.parentElement!;
    const place = () => {
      const me = pin.querySelector<HTMLElement>(".ed-me");
      if (!me) return;
      const m = me.getBoundingClientRect(), o = pin.getBoundingClientRect();
      el.style.setProperty("--x0", `${m.left - o.left}px`); el.style.setProperty("--y0", `${m.top - o.top}px`); el.style.setProperty("--w0", `${m.width}px`);
    };
    const ro = new ResizeObserver(place); ro.observe(pin); place(); document.fonts.ready.then(place);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="mlens" aria-hidden>
      <div className="mlens-words"><p>Product, built<br />end to end</p><p>AIoT · Digital twins<br />Smart cities</p></div>
      <span className="mlens-ring" /><span className="mlens-ring b" />
      <div className="mlens-glass">
        <div className="mlens-stage">
          <img className="human" src="/img/mark-cutout.webp" alt="" />
          <div className="bot"><img src="/img/mark-robot.webp" alt="" /></div>
          <span className="mlens-scan" />
        </div>
      </div>
    </div>
  );
}

const all = [...proof, { value: "~6 yrs", label: "product and engineering experience", where: "" }];

// Who I am, in two sentences.
export function PhoneIntro() {
  return (
    <div className="ph-intro">
      <Statement text="I grew up in Batangas, Philippines, with big dreams and no clear idea where life would lead me. Today I build connected products in the UAE." accent={6} />
    </div>
  );
}

// The proof: results and credentials, ahead of the work itself.
export function PhoneProof() {
  return (
    <section className="ph-proof" aria-label="Results and credentials">
      <p className="ph-kicker">The proof</p>
      <h2>What changed because of the work.</h2>
      <dl className="ph-nums">
        {all.map((p) => <div key={p.value}><dt className="display"><CountUp value={p.value} /></dt><dd>{p.label}{p.where && <b>{p.where}</b>}</dd></div>)}
      </dl>
      <p className="ph-creds">MBA with Distinction · BS Electronics Engineering · Licensed Electronics Engineer · Certified Scrum Product Owner</p>
    </section>
  );
}

// Who I am away from the desk, in the words of the About page.
export function PhoneOutside() {
  return (
    <section className="ph-outside" aria-label="Outside work">
      <h2>Outside work.</h2>
      <p>Along the way I became an <strong>Eagle Scout</strong>. Since then I have been exploring business ideas, improving my health, and learning how to enjoy life beyond work.</p>
      <Link href="/about/" className="go">My whole story ↗</Link>
    </section>
  );
}

const marks = ["aldar", "disruptx", "terminus", "samsung"];

// One recommendation fills the screen at a time: company, words, name, face. The page turns from night to day on the way.
export function PhoneVoices() {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const N = recommendations.length;
  const onP = useCallback((p: number) => setOn(Math.round(p * (N - 1))), [N]);
  useScrollProgress(ref, "pin", onP);
  // long quotes on short screens or with large system text: shrink until the whole card fits, nothing is cut
  useEffect(() => {
    const stack = ref.current!.querySelector<HTMLElement>(".pv-stack")!;
    const fit = () => stack.querySelectorAll("figure").forEach((f) => {
      const q = f.querySelector("blockquote")!;
      q.style.fontSize = ""; delete f.dataset.tight;
      if (getComputedStyle(f).position !== "absolute") return;
      const tall = () => [...f.children].reduce((h, c) => h + (c as HTMLElement).offsetHeight + parseFloat(getComputedStyle(c).marginTop) + parseFloat(getComputedStyle(c).marginBottom), 0) > stack.clientHeight - 4;
      if (tall()) f.dataset.tight = "";
      for (let px = parseFloat(getComputedStyle(q).fontSize) - .5; px >= 10 && tall(); px -= .5) q.style.fontSize = `${px}px`;
    });
    const ro = new ResizeObserver(fit); ro.observe(stack); document.fonts.ready.then(fit);
    return () => ro.disconnect();
  }, []);
  const light = on >= Math.ceil(N / 2);
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <section ref={ref} id="voices" data-tone={light ? "light" : "dark"} className="ph-only pv" style={{ ["--n" as string]: N }} aria-label="What people who worked with me say">
      <div className="pv-pin">
        <p className="pv-count" style={{ ["--w" as string]: `${((on + 1) / N) * 100}%` }}>Recommendations · {two(on + 1)} / {two(N)}</p>
        <div className="pv-stack">
          {recommendations.map((r, i) => {
            const mark = marks.find((m) => r.org.toLowerCase().replace("-", "").startsWith(m));
            return (
              <figure key={r.name} className={i === on ? "on" : ""} aria-hidden={i !== on}>
                <p className="pv-org">{mark ? <img src={`/logos/${mark}-${light ? "dark" : "light"}.png`} alt={r.org} /> : r.org}</p>
                <blockquote data-size={r.quote.length > 400 ? "s" : r.quote.length > 230 ? "m" : "l"}>{twoTone(r.quote, r.name)}</blockquote>
                <figcaption>
                  <b>{r.name}</b><span>{r.role}</span>
                  {r.photo ? <img src={r.photo} alt="" loading="lazy" /> : <i aria-hidden>{r.name.split(" ").map((w) => w[0]).join("")}</i>}
                </figcaption>
              </figure>
            );
          })}
        </div>
        <a className="pv-skip" href="#after-voices">Skip recommendations ↓</a>
      </div>
    </section>
  );
}

// Projects: a big statement, then numbered cards to swipe sideways.
export function PhoneProjects() {
  return (
    <section id="work" className="ph-only wp" aria-label="Personal and professional projects">
      <h2>{items.length} projects<span>Personal &amp; professional</span></h2>
      <ol>
        {items.map((it, i) => {
          const src = it.shots[0].startsWith("/") ? it.shots[0] : `/img/projects/${it.shots[0]}.webp`;
          return (
            <li key={it.slug}>
              <b aria-hidden>{String(i + 1).padStart(2, "0")}</b>
              <figure><img src={src} alt="" loading="lazy" /></figure>
              <h3>{it.name}</h3>
              <p>{it.line}</p>
              <Link className="go" href={`/projects/${it.slug}/`}>View project ↗</Link>
            </li>
          );
        })}
      </ol>
      <p className="swipe" aria-hidden>Swipe sideways →</p>
      <div className="more"><Link href="/projects/" className="btn btn-ghost">All projects →</Link><Link href="/case-studies/" className="btn btn-ghost">Case studies →</Link><Link href="/lab/" className="btn btn-ghost">Try the interactive demos</Link></div>
    </section>
  );
}

// Expertise: every layer in reading order.
export function PhoneLayers() {
  return (
    <ol className="ph-only ph-list">
      {layers.map((l, i) => <li key={l.name}><small>Layer {i + 1} of {layers.length}</small><h3>{l.name}</h3><p>{l.plain}</p><p>{l.where}</p></li>)}
    </ol>
  );
}
