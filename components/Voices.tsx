"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { recommendations } from "@/content/data";

const initials = (n: string) => n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
const SLIDE = 9000;

// Interactive recommendations: auto advancing, swipe or arrow keys, pauses on hover and focus, progress per person.
export function Voices() {
  const [i, setI] = useState(0), [dir, setDir] = useState(1), [paused, setPaused] = useState(false);
  const n = recommendations.length, r = recommendations[i];
  const reduce = useRef(false);
  const go = (to: number) => { setDir(to > i || (i === n - 1 && to === 0) ? 1 : -1); setI((to + n) % n); };
  useEffect(() => { reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);
  useEffect(() => {
    if (paused || reduce.current) return;
    const t = window.setTimeout(() => go(i + 1), SLIDE);
    return () => window.clearTimeout(t);
  }); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="voices" role="region" aria-roledescription="carousel" aria-label="Recommendations" tabIndex={0}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); }}>
      <span aria-hidden className="voices-mark">&ldquo;</span>
      <motion.div drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25} style={{ touchAction: "pan-y" }}
        onDragEnd={(_, info) => { if (info.offset.x < -60) go(i + 1); else if (info.offset.x > 60) go(i - 1); }}>
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.figure key={i} custom={dir} aria-live="polite"
            initial={{ opacity: 0, x: dir * 48, filter: "blur(6px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} exit={{ opacity: 0, x: dir * -48, filter: "blur(6px)" }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}>
            <blockquote className="voices-quote">{r.quote}</blockquote>
            <figcaption className="mt-7 flex items-center justify-center gap-4 text-left">
              {r.photo
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={r.photo} alt="" className="voices-avatar object-cover" />
                : <span aria-hidden className="orb voices-avatar">{initials(r.name)}</span>}
              <span><b className="block text-ink">{r.name}</b><span className="block text-sm text-soft">{[r.role, r.org].filter(Boolean).join(", ")}</span></span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </motion.div>
      <div className="mt-8 flex items-center justify-center gap-3">
        <button aria-label="Previous recommendation" onClick={() => go(i - 1)} className="voices-btn">←</button>
        <div className="flex gap-2" role="tablist" aria-label="Choose a recommendation">
          {recommendations.map((x, k) => (
            <button key={x.name} role="tab" aria-selected={k === i} aria-label={x.name} onClick={() => go(k)} className="voices-dot" data-on={k === i}>
              <span style={k === i && !paused && !reduce.current ? { animation: `voicesFill ${SLIDE}ms linear forwards` } : k === i ? { transform: "scaleX(1)" } : undefined} />
            </button>
          ))}
        </div>
        <button aria-label="Next recommendation" onClick={() => go(i + 1)} className="voices-btn">→</button>
      </div>
      <p className="mono mt-4 text-center text-[.7rem] text-soft">{i + 1} / {n} · as written on LinkedIn</p>
    </div>
  );
}
