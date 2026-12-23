"use client";
import { useEffect, useState } from "react";

// Scroll storytelling is an enhancement: only for fine pointers, roomy viewports and visitors who allow motion.
// Server render and every other case get the ordinary stacked layout.
export function useStory(minWidth = 768, minHeight = 600) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const q = window.matchMedia(`(min-width: ${minWidth}px) and (min-height: ${minHeight}px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`);
    const set = () => setOn(q.matches);
    set(); q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, [minWidth, minHeight]);
  return on;
}
