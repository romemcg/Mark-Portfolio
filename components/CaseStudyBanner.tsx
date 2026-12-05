"use client";
import { usePathname } from "next/navigation";

// Home page announcement bar linking to the standalone interactive Digital Twin case study (public/case-study/).
export function CaseStudyBanner() {
  const path = usePathname();
  if (path !== "/") return null;
  return (
    <a href="/case-study/" className="flex items-center border-b border-line/10 bg-tint text-ink justify-center gap-2.5 px-4 py-2.5 text-center text-[13px] font-semibold leading-snug tracking-wide">
      <span className="rounded-full px-2.5 py-0.5 text-[11px] tracking-[.08em] bg-accent text-onaccent">NEW</span>
      <span>Interactive case study: From Physical Assets to Autonomous Operations</span>
      <span aria-hidden className="text-accent">→</span>
    </a>
  );
}
