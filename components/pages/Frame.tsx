import type { Visual } from "@/content/visuals";

// A large picture with an honest caption. The image opens out as it scrolls into view (CSS only).
export function Frame({ visual, eager, className = "" }: { visual: Visual; eager?: boolean; className?: string }) {
  return (
    <figure className={`fr ${visual.portrait ? "fr-portrait" : ""} ${visual.src.startsWith("/img/sites/") ? "fr-small" : ""} ${className}`}>
      <div className="fr-box">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={eager && visual.src.startsWith("/img/scenes/") ? visual.src.replace("/scenes/", "/scenes/lg/") : visual.src} alt={visual.alt} loading={eager ? "eager" : "lazy"} decoding="async" />
      </div>
    </figure>
  );
}
