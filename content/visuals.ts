// One place that says which picture stands for which piece of work, and what that picture is.
export type Visual = { src: string; alt: string; note: string; portrait?: boolean };

const shot = (f: string, alt: string): Visual => ({ src: `/img/projects/${f}.webp`, alt, note: "Screenshot" });
const art = (f: string, alt: string): Visual => ({ src: `/img/projects/${f}.webp`, alt, note: "Illustrative, not a system capture" });

export const projectVisual: Record<string, Visual> = {
  likaro: shot("likaro-landing", "LIKARO landing screen over a 3D tower"),
  "smart-city-intelligence-hub": shot("hub-home", "Smart City Intelligence Hub home page"),
  "life-os": shot("lifeos-dashboard", "LIFE OS dashboard"),
  careeros: { src: "/img/projects/careeros-match.webp", alt: "CareerOS job matching screen", note: "Mockup with sample data" },
  "wakeful-morning": { src: "/img/projects/wakeful-morning-onboarding.webp", alt: "Wakeful Morning onboarding screen", note: "Prototype screen", portrait: true },
  "arte-creative-hub": { src: "/img/projects/arte-cover.webp", alt: "Arte Creative Hub website and phone view", note: "Concept design" },
  "aldar-connected-communities": art("saadiyat", "Illustrated smart parking scene"),
  "terminus-presales-programmes": { src: "/img/art/terminus.webp", alt: "Map of government and enterprise programme areas", note: "Illustrative, not a system capture" },
  "disrupt-x-marketplace": { src: "/img/art/marketplace.webp", alt: "Illustrative enterprise marketplace screen", note: "Illustrative, not a system capture" },
  "samsung-manufacturing-engineering": { src: "/img/art/samsung.webp", alt: "Production flow from concept to mass production", note: "Illustrative, not a system capture" },
  "disrupt-x-iot-platforms": art("masdar", "Illustrative smart city dashboard"),
  "abu-dhabi-equestrian-club": art("equestrian", "Illustrative environmental dashboard"),
  "emirates-golf-club": art("golf", "Illustrative asset tracking dashboard"),
  "masdar-city": art("masdar", "Illustrative district dashboard"),
  "al-ghurair-centre": art("ghurair", "Illustrative retail centre dashboard"),
  "al-wasl-residence": art("alwasl", "Illustrative residential dashboard"),
};

export const caseVisual: Record<string, Visual> = {
  "smart-city-solution-blueprint": art("blueprint", "Illustrative vendor scoring matrix"),
  "personal-execution-system": shot("lifeos-today", "LIFE OS today view"),
  "ai-that-cannot-invent": { src: "/img/projects/careeros-facts.webp", alt: "CareerOS verified facts screen", note: "Mockup with sample data" },
};
