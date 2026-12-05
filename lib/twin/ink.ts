// Collects the on-screen rectangles of hero text so the 3D layer can clear a soft, page-coloured pocket
// behind them. Text keeps its normal theme colour: no duplicate layer, no hard colour boundary.
import type { Twin } from "./scene";

export type Ink = { update(twin: Twin | null): void; dispose(): void };

export function createInk(): Ink {
  const range = document.createRange();
  return {
    update(twin) {
      if (!twin) return;
      const out: number[][] = [];
      document.querySelectorAll<HTMLElement>("[data-twin-line]").forEach((n) => {
        range.selectNodeContents(n);
        const r = range.getBoundingClientRect();
        if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) return;
        out.push([r.left - 24, r.top - 14, r.width + 48, r.height + 28]);
      });
      twin.setScrim(out);
    },
    dispose() {},
  };
}
