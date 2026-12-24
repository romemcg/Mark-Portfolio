// One place that says which picture stands for which piece of work, and what that picture is.
export type Visual = { src: string; alt: string; note: string; portrait?: boolean; photo?: boolean };

const shot = (f: string, alt: string): Visual => ({ src: `/img/projects/${f}.webp`, alt, note: "" });
const art = (f: string, alt: string): Visual => ({ src: `/img/projects/${f}.webp`, alt, note: "" });
const photo = (f: string, alt: string): Visual => ({ src: `/img/photo/${f}.webp`, alt, note: "", photo: true });

// Openly licensed photographs, served from Wikimedia Commons at 1920px. Credited on /credits.
const wiki = (path: string, alt: string): Visual => ({ src: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${path}`, alt, note: "", photo: true });
export const alRaha = wiki("1/15/Al_Raha_Beach%2C_Abu_Dhabi.jpg/1920px-Al_Raha_Beach%2C_Abu_Dhabi.jpg", "Al Raha Beach, Abu Dhabi, with the Aldar headquarters");
const calamba = wiki("7/7a/9854Batino%2C_Calamba_City_03.jpg/1920px-9854Batino%2C_Calamba_City_03.jpg", "Industrial park entrance in Calamba, Laguna, Philippines");
const gateway = wiki("a/a7/2018-08-31_-_LoRaWan_Gateway_HoernCampus_Kiel.jpg/1920px-2018-08-31_-_LoRaWan_Gateway_HoernCampus_Kiel.jpg", "LoRaWAN gateway above a city waterfront");

const masdar = wiki("9/96/Masdar_City_in_March_2022_01.jpg/1920px-Masdar_City_in_March_2022_01.jpg", "Masdar City, Abu Dhabi, at night");

const site = (n: string, alt: string): Visual => ({ src: `/img/sites/${n}.webp`, alt, note: "", photo: true });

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
  "aldar-connected-communities": alRaha,
  "terminus-presales-programmes": { src: "/img/terminus-robots.svg", alt: "Illustration of three service robots", note: "", photo: true },
  "samsung-manufacturing-engineering": calamba,
  "disrupt-x-iot-platforms": gateway,
  "masdar-city": masdar,
  "al-ghurair-centre": site("ghurair", "Al Ghurair Centre, Dubai"),
};

export const caseVisual: Record<string, Visual> = {
  "smart-city-solution-blueprint": photo("control", "Operations room with screens"),
  "personal-execution-system": shot("lifeos-today", "LIFE OS today view"),
  "ai-that-cannot-invent": { src: "/img/projects/careeros-facts.webp", alt: "CareerOS verified facts screen", note: "" },
};
