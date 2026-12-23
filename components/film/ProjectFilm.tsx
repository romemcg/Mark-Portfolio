"use client";
import Link from "next/link";
import { useCallback, useRef } from "react";
import { Maturity } from "@/components/Maturity";
import { projectLevel } from "@/content/recruiting";
import { useScrollProgress } from "./useScrollProgress";

/* eslint-disable @next/next/no-img-element */
const Shot = ({ n, alt = "", className = "" }: { n: string; alt?: string; className?: string }) => <img src={`/img/projects/${n}.webp`} alt={alt} aria-hidden={!alt} loading="lazy" className={className} />;

function Scene({ slug, kind, name, title, line, onP, children }: { slug: string; kind: string; name: string; title: string; line: string; onP?: (p: number, el: HTMLElement) => void; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const cb = useCallback((p: number) => onP?.(p, ref.current!), [onP]);
  useScrollProgress(ref, "pin", cb);
  return (
    <article ref={ref} className={`scene scene-${kind}`}>
      <div className="scene-pin">
        <div className="scene-words">
          <p className="scene-name">{name}<Maturity level={projectLevel[slug]} /></p>
          <h3 className="scene-title">{title}</h3>
          <p className="scene-line">{line}</p>
          <Link href={`/projects/${slug}/`} className="btn btn-accent">View project <span aria-hidden className="arrow">→</span></Link>
        </div>
        <div className="scene-art">{children}</div>
      </div>
    </article>
  );
}

// the laptop screen changes with the lid fully open: build, break, then the landing view
const likaroScreen = (p: number, el: HTMLElement) => { el.dataset.step = String(p < 0.5 ? 0 : p < 0.75 ? 1 : 2); };
const tiles = ["lifeos-today", "lifeos-roadmap", "lifeos-checkins", "lifeos-dashboard", "lifeos-career", "lifeos-finances"];

export function ProjectFilm({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="film">
      <div className="film-head night"><div className="wrap">{head}</div></div>

      <Scene slug="likaro" kind="likaro" name="LIKARO" title="Learn connected systems by making them break." line="I built a 3D studio where a sensor you place, wire and unplug changes what the digital twin knows." onP={likaroScreen}>
        <div className="laptop">
          <div className="lid">
            <Shot n="likaro-twin" alt="LIKARO mission screen linking a meeting room sensor reading to the digital twin" className="s0" />
            <Shot n="likaro-storm" className="s1" /><Shot n="likaro-landing" className="s2" />
          </div>
          <div className="deck"><i /></div>
        </div>
      </Scene>

      <Scene slug="smart-city-intelligence-hub" kind="hub" name="Smart City Intelligence Hub" title="See how the smart city stack connects." line="I made relationships the main view, so an unfamiliar term leads to the system it belongs to.">
        <div className="orbit">
          <i className="halo h1" /><i className="halo h2" /><i className="halo h3" />
          <div className="lens"><Shot n="hub-graph" alt="Knowledge graph view of Smart City Intelligence Hub" /></div>
          {["hub-home", "hub-protocols", "hub-usecases", "hub-architecture"].map((n, i) => <Shot key={n} n={n} className={`fly fly-${i}`} />)}
        </div>
      </Scene>

      <Scene slug="life-os" kind="life" name="LIFE OS" title="A day you can actually finish." line="I made capacity the rule: what does not fit moves to Later instead of becoming an overdue pile.">
        <div className="wall">
          {[0, 1, 2].map((c) => (
            <div key={c} className={`col col-${c}`}>
              {[...tiles.slice(c * 2), ...tiles.slice(0, c * 2)].slice(0, 5).map((n, i) => <Shot key={n} n={n} alt={c === 0 && i === 0 ? "LIFE OS Today screen with the daily plan" : ""} />)}
            </div>
          ))}
        </div>
      </Scene>

      <div className="film-foot night"><div className="wrap">{children}</div></div>
    </div>
  );
}
