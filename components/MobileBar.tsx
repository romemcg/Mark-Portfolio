import { site } from "@/content/data";
export function MobileBar() {
  return (
    <div className="mobile-bar glass md:hidden" role="region" aria-label="CV and contact">
      <a href="/Mark-Gomez-CV.pdf" download className="btn btn-accent flex-1 justify-center !min-h-0 !py-2.5 !text-sm">Download CV</a>
      <a href={`mailto:${site.email}`} className="btn btn-ghost flex-1 justify-center !min-h-0 !py-2.5 !text-sm">Email Mark</a>
    </div>
  );
}
