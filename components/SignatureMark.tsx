import art from "@/lib/signature-paths.json";

// Mark's own lettering, drawn as vectors (source: scripts/signature). Ten letter slots, the underline and the period.
export const SIGNATURE_STOPS = [228, 300, 378, 468, 500, 668, 742, 858, 950, 1028, 1070];
export const SIGNATURE_BOX = { x: 0, width: 1072 };
const letterAt = [0, 1, 2, 3, -1, 4, 5, 6, 7, 8]; // the space between the names has no artwork

export function SignatureArt({ size, typed = 11 }: { size: "small" | "large"; typed?: number }) {
  const a = art[size];
  return (
    <svg viewBox="0 5 1072 255" fill="currentColor" aria-hidden focusable="false">
      <g transform="translate(23.4 0) skewX(-9)">
        {letterAt.map((l, i) => l < 0 ? null : (
          <g key={i} className="sg" data-on={i < typed} style={{ ["--c" as string]: i }}>{a.letters[l].map((d, k) => <path key={k} d={d} />)}</g>
        ))}
        <g className="sg-line" data-on={typed >= 10}>{a.flourish.map((d, k) => <path key={k} d={d} />)}</g>
      </g>
      <circle className="sg sg-dot" data-on={typed >= 11} style={{ ["--c" as string]: 10 }} cx="1050" cy="189" r={size === "small" ? 17 : 14} />
    </svg>
  );
}
