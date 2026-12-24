// One place that says which picture stands for which piece of work, and what that picture is.
export type Visual = { src: string; alt: string; note: string; portrait?: boolean; photo?: boolean };

const shot = (f: string, alt: string): Visual => ({ src: `/img/projects/${f}.webp`, alt, note: "" });
const art = (f: string, alt: string): Visual => ({ src: `/img/projects/${f}.webp`, alt, note: "" });

// Openly licensed photographs, served from Wikimedia Commons at 1920px. Credited on /credits.
const wiki = (path: string, alt: string): Visual => ({ src: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${path}`, alt, note: "", photo: true });

const masdar = wiki("9/96/Masdar_City_in_March_2022_01.jpg/1920px-Masdar_City_in_March_2022_01.jpg", "Masdar City, Abu Dhabi, at night");

const site = (n: string, alt: string): Visual => ({ src: `/img/sites/${n}.webp`, alt, note: "", photo: true });

// A 3D scene, rendered from lib/scenes.js into a short loop.
const scene = (n: string, alt: string): Visual => ({ src: `/img/scenes/${n}.webp`, alt, note: "" });

export const projectVisual: Record<string, Visual> = {
  "emirates-golf-club": site("golf", "Emirates Golf Club, Dubai"),
  "abu-dhabi-equestrian-club": site("equestrian", "Abu Dhabi Equestrian Club"),
  "al-wasl-residence": site("alwasl", "Al Wasl residential community"),
  likaro: shot("likaro-landing", "LIKARO landing screen over a 3D tower"),
  "smart-city-intelligence-hub": shot("hub-home", "Smart City Intelligence Hub home page"),
  "life-os": shot("lifeos-dashboard", "LIFE OS dashboard"),
  careeros: { src: "/img/projects/careeros-match.webp", alt: "CareerOS job matching screen", note: "" },
  "wakeful-morning": { src: "/img/projects/wakeful-morning-onboarding.webp", alt: "Wakeful Morning onboarding screen", note: "", portrait: true },
  "arte-creative-hub": { src: "/img/projects/arte-cover.webp", alt: "Arte Creative Hub website and phone view", note: "" },
  "masdar-city": masdar,
  "aldar-connected-communities": scene("aldar", "3D scene: connected communities and a command and control centre"),
  "terminus-presales-programmes": scene("terminus", "3D scene: service robots and a digital twin"),
  "samsung-manufacturing-engineering": scene("samsung", "3D scene: a manufacturing line placing a chip on a phone"),
  "disrupt-x-iot-platforms": scene("disruptx", "3D scene: an IoT platform dashboard connected to sensors"),
  "smart-destination-tourist-park": scene("park", "3D scene: a fictional tourist park with a coaster alert and an operations view"),
  "wastewater-tunnel-digital-twin": scene("tunnelnet", "3D scene: a cutaway tunnel network with a surface map and an operations panel"),
  "disrupt-x-marketplace": scene("marketplace", "3D scene: a marketplace of sensors, gateways, dashboards and apps"),
  "terminus-smart-hospitality-robotics": scene("hospitality", "3D scene: service robots in a hotel lobby"),
  "terminus-smart-residential": scene("residential", "3D scene: a smart home with its connected devices"),
  "terminus-infrastructure-digital-twins": scene("infratwin", "3D scene: a wastewater tunnel and its digital twin"),
  "terminus-emaar-egypt-crowd-traffic-poc": scene("crowd", "3D scene: AI cameras reading crowd density and traffic"),
  "al-ghurair-centre": site("ghurair", "Al Ghurair Centre, Dubai"),
};

export const caseVisual: Record<string, Visual> = {
  "smart-city-solution-blueprint": { src: "/img/mockups/blueprint.webp", alt: "Concept mock-up: a vendor scoring matrix", note: "" },
  "smart-education-smart-cities": { src: "/img/mockups/education.webp", alt: "Concept mock-up: smart education use cases", note: "" },
  "live-aldar-app-review": { src: "/img/mockups/appreview.webp", alt: "Concept mock-up: a public app review board", note: "" },
  "ai-maintenance-queue": { src: "/img/mockups/maintenance.webp", alt: "Concept mock-up: a maintenance inspection queue", note: "" },
  "ai-resident-services": { src: "/img/mockups/resident.webp", alt: "Concept mock-up: a resident request with approval steps", note: "" },
  "ai-manufacturing-experiments": { src: "/img/mockups/experiments.webp", alt: "Concept mock-up: lot comparison and ranked hypotheses", note: "" },
  "ai-menu-to-meal": { src: "/img/mockups/meal.webp", alt: "Concept mock-up: a dish turned into a cooking plan", note: "" },
  "personal-execution-system": shot("lifeos-today", "LIFE OS today view"),
  "ai-that-cannot-invent": { src: "/img/projects/careeros-facts.webp", alt: "CareerOS verified facts screen", note: "" },
};
