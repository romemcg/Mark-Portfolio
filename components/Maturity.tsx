import type { Level } from "@/content/recruiting";
const tone: Record<Level, string> = {
  "Delivered at employer": "#16A34A", "Employer work": "#0EA5E9", "Proposals and POC framing": "#0891B2", "Live, in development": "#0D9488",
  "In development": "#F59E0B", Prototype: "#8B5CF6", Concept: "#64748B", Research: "#0891B2", "Product review": "#64748B",
};
export function Maturity({ level }: { level?: Level }) {
  if (!level) return null;
  const c = tone[level];
  return (
    <span className="chip" style={{ color: `color-mix(in srgb, ${c} 40%, rgb(var(--ink)))`, background: `color-mix(in srgb, ${c} 14%, transparent)`, borderColor: `color-mix(in srgb, ${c} 45%, transparent)` }}>
      <span aria-hidden className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full" style={{ background: c }} />{level}
    </span>
  );
}
