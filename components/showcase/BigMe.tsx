"use client";
import { useEffect, useRef } from "react";

// The character, large, running through his moves: waves, jumps, sits down and gets up again.
// [sheet, frame width, frame height, frames per second, times round]
const reel = [["wave", 356, 688, 8, 2], ["jump", 360, 699, 10, 1], ["wave", 356, 688, 8, 1], ["sit", 338, 702, 6, 1]] as const;

export function BigMe({ wave = false }: { wave?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const parts = Array.from(el.querySelectorAll<HTMLElement>("i"));
    // where he is only saying hello he keeps to the wave
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0, move = 0, frame = 0, round = 0;
    const step = () => {
      const [, , , fps, times] = reel[move];
      parts.forEach((p, i) => { p.style.opacity = i === move ? "1" : "0"; });
      parts[move].style.backgroundPositionX = `${(frame / 11) * 100}%`;
      // the sit holds for a moment while he is down
      const wait = reel[move][0] === "sit" && frame === 5 ? 2200 : 1000 / fps;
      if (++frame === 12) { frame = 0; if (++round === times) { round = 0; move = wave ? 0 : (move + 1) % reel.length; } }
      timer = window.setTimeout(step, wait);
    };
    const io = new IntersectionObserver(([e]) => { clearTimeout(timer); if (e.isIntersecting) step(); }, { rootMargin: "20% 0px" });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, [wave]);
  return (
    <div ref={ref} className="bigme" role="img" aria-label={wave ? "An animated 3D character of Mark waving" : "An animated 3D character of Mark waving, jumping and sitting down"}>
      {(wave ? reel.slice(0, 1) : reel).map(([n, w, h], i) => <i key={i} style={{ aspectRatio: `${w} / ${h}`, backgroundImage: `url(/img/buddy/big-${n}.webp)`, opacity: i ? 0 : 1 }} />)}
    </div>
  );
}
