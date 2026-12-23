// One place that says which picture stands for which piece of work, and what that picture is.
export type Visual = { src: string; alt: string; note: string; portrait?: boolean; photo?: boolean };

const shot = (f: string, alt: string): Visual => ({ src: `/img/projects/${f}.webp`, alt, note: "" });
const art = (f: string, alt: string): Visual => ({ src: `/img/projects/${f}.webp`, alt, note: "" });
const photo = (f: string, alt: string): Visual => ({ src: `/img/photo/${f}.webp`, alt, note: "", photo: true });

export const projectVisual: Record<string, Visual> = {
  likaro: shot("likaro-landing", "LIKARO landing screen over a 3D tower"),
  "smart-city-intelligence-hub": shot("hub-home", "Smart City Intelligence Hub home page"),
  "life-os": shot("lifeos-dashboard", "LIFE OS dashboard"),
  careeros: { src: "/img/projects/careeros-match.webp", alt: "CareerOS job matching screen", note: "" },
  "wakeful-morning": { src: "/img/projects/wakeful-morning-onboarding.webp", alt: "Wakeful Morning onboarding screen", note: "", portrait: true },
  "arte-creative-hub": { src: "/img/projects/arte-cover.webp", alt: "Arte Creative Hub website and phone view", note: "" },
  "aldar-connected-communities": photo("city-night", "City skyline and streets at night"),
  "terminus-presales-programmes": photo("skyline", "City skyline at sunset"),
  "disrupt-x-marketplace": photo("circuit", "Light moving along circuit traces"),
  "samsung-manufacturing-engineering": photo("robots", "Robotic production line"),
  "disrupt-x-iot-platforms": photo("sensor", "A connected sensor module"),
  "abu-dhabi-equestrian-club": photo("skyline", "City skyline at sunset"),
  "emirates-golf-club": photo("highway", "Traffic on a wide road from above"),
  "masdar-city": photo("map", "Map of the world drawn in light"),
  "al-ghurair-centre": photo("city-night", "City at night"),
  "al-wasl-residence": photo("highway", "Road seen from above"),
};

export const caseVisual: Record<string, Visual> = {
  "smart-city-solution-blueprint": photo("control", "Operations room with screens"),
  "personal-execution-system": shot("lifeos-today", "LIFE OS today view"),
  "ai-that-cannot-invent": { src: "/img/projects/careeros-facts.webp", alt: "CareerOS verified facts screen", note: "" },
};
