// Protected content zones: the on-screen rectangles of readable content. The 3D compositing mask is multiplied
// down inside them (lib/twin/scene.ts), in every interaction state.
import type { Twin } from "./scene";

export type Ink = { update(twin: Twin | null): void; dispose(): void };

const TEXT = "[data-twin-line], main :is(h1,h2,h3,h4,p,li,dt,dd,label,figcaption,blockquote), footer :is(p,li)";
const BOX = "main :is(.btn,.voices,button,.card,.glass,.chip,.seg,.portrait,img,table,input,textarea,svg[role=img])";
const MAX = 32;

export function createInk(): Ink {
  const range = document.createRange();
  let text: Element[] = [], box: Element[] = [], stamp = 0, path = "";
  return {
    update(twin) {
      if (!twin) return;
      const now = performance.now();
      if (now - stamp > 350 || path !== location.pathname) {
        stamp = now; path = location.pathname;
        text = [...document.querySelectorAll(TEXT)]; box = [...document.querySelectorAll(BOX)];
      }
      const out: number[][] = []; // [left, top, right, bottom]
      const add = (el: Element, tight: boolean) => {
        let r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight || r.width < 4 || r.height < 4) return;
        if (tight) { range.selectNodeContents(el); const t = range.getBoundingClientRect(); if (t.width > 4) r = t; }
        out.push([r.left - 14, r.top - 8, r.right + 14, r.bottom + 8]);
      };
      box.forEach((e) => add(e, false)); text.forEach((e) => add(e, true));
      // merge neighbours into calm, continuous zones so the clearing never reads as a set of cutouts
      for (let gap = 14; ; gap += 24) {
        for (let i = 0; i < out.length; i++) {
          for (let j = i + 1; j < out.length; j++) {
            const a = out[i], b = out[j];
            if (b[0] > a[2] + gap || b[2] < a[0] - gap || b[1] > a[3] + gap || b[3] < a[1] - gap) continue;
            a[0] = Math.min(a[0], b[0]); a[1] = Math.min(a[1], b[1]); a[2] = Math.max(a[2], b[2]); a[3] = Math.max(a[3], b[3]);
            out.splice(j, 1); j = i;
          }
        }
        if (out.length <= MAX || gap > 200) break;
      }
      twin.setScrim(out.map(([l, t, r, b]) => [l, t, r - l, b - t]));
    },
    dispose() {},
  };
}
