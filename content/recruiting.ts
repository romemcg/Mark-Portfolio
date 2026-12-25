// Recruiting layer. Every statement here restates content already in data.ts or prd.ts.
export type Level = "Delivered at employer" | "Employer work" | "Proposals and POC framing" | "Live, in development" | "In development" | "Prototype" | "Concept" | "Research" | "Product review";

export const projectLevel: Record<string, Level> = {
  "aldar-connected-communities": "Delivered at employer", "terminus-presales-programmes": "Proposals and POC framing", "terminus-smart-hospitality-robotics": "Proposals and POC framing", "terminus-smart-residential": "Proposals and POC framing", "terminus-infrastructure-digital-twins": "Proposals and POC framing",
  "smart-destination-tourist-park": "Proposals and POC framing", "wastewater-tunnel-digital-twin": "Proposals and POC framing",
  "disrupt-x-iot-platforms": "Delivered at employer", "disrupt-x-marketplace": "Employer work",
  "abu-dhabi-equestrian-club": "Delivered at employer", "emirates-golf-club": "Delivered at employer", "masdar-city": "Delivered at employer",
  "al-ghurair-centre": "Delivered at employer", "al-wasl-residence": "Delivered at employer",
  likaro: "In development", "smart-city-intelligence-hub": "Live, in development", "life-os": "Prototype", careeros: "In development",
  "wakeful-morning": "Prototype", "arte-creative-hub": "Concept",
};
export const caseLevel: Record<string, Level> = {
  "smart-city-solution-blueprint": "Delivered at employer", "smart-education-smart-cities": "Research", "live-aldar-app-review": "Product review",
  "personal-execution-system": "Prototype", "ai-that-cannot-invent": "In development", "ai-maintenance-queue": "Concept",
  "ai-resident-services": "Concept", "ai-manufacturing-experiments": "Concept", "ai-menu-to-meal": "Concept",
};

export const proof = [
  { value: "~40%", label: "faster infrastructure failure response", where: "Aldar Properties PJSC" },
  { value: "AED 30M+", label: "digital platforms portfolio exposure", where: "Aldar Properties PJSC" },
  { value: "95%+", label: "reported UAT success rate", where: "Disrupt-X" },
];

export type Story = { title: string; where: string; level: Level; problem: string; mine: string; decision: string; tech: string; result: string; href: string };
export const stories: Story[] = [
  { title: "A repeatable way to choose smart city solutions", where: "Aldar Properties PJSC", level: "Delivered at employer",
    problem: "Solutions were evaluated one at a time, often from vendor pitches, and each development repeated the planning.",
    mine: "Defined the blueprint: digital use cases, a vendor evaluation checklist, scoring criteria and an impact assessment.",
    decision: "Score first, shortlist second. One framework reused beat three bespoke assessments.",
    tech: "Seven evaluation criteria, paired with MVP site selection and adoption tracking after deployment.",
    result: "Applied across Saadiyat, Mamsha and The Grove, reducing repeated planning work.", href: "/case-studies/smart-city-solution-blueprint/" },
  { title: "Making IoT deployments get used", where: "Disrupt-X", level: "Delivered at employer",
    problem: "Clients were buying IoT hardware but struggling to turn it into operational value. Adoption was the bottleneck.",
    mine: "Owned the lifecycle from concept to deployment, the roadmap and backlog, and structured testing with engineering, QA, partners and customers.",
    decision: "Treat adoption, not connectivity, as the problem to solve, and turn operator feedback into requirements.",
    tech: "LoRaWAN, NB-IoT, Sigfox, BLE and cellular connectivity, APIs and dashboards, user acceptance testing.",
    result: "About 15% platform adoption growth and a 95%+ UAT success rate, as shared team outcomes.", href: "/projects/disrupt-x-iot-platforms/" },
  { title: "Framing what to prove before building", where: "Terminus Group", level: "Proposals and POC framing",
    problem: "Government and enterprise needs had to become solutions engineering could validate and deliver.",
    mine: "Led requirements and solution framing for municipal infrastructure, and supported smart destination use case definition.",
    decision: "Prioritise the most feasible ideas and agree the POC validation path and success criteria first.",
    tech: "Integration and data flow requirements across devices, gateways, APIs, data services, digital twins and dashboards.",
    result: "Contributed to proposals, solution definition and requirements. No outcome figures are claimed.", href: "/projects/terminus-presales-programmes/" },
  { title: "AI that cannot invent facts", where: "CareerOS, own project", level: "In development",
    problem: "AI writing tools can state things about a person that are not true.",
    mine: "Product owner, designer and builder. Wrote the build brief and the rules the system must never break.",
    decision: "Build from verified facts only, with a person approving what gets used.",
    tech: "Local desktop app with a fact base, verified fact rules and a golden check on the template render.",
    result: "Fact base and rules are built and tested. The end to end approval flow is next.", href: "/case-studies/ai-that-cannot-invent/" },
];
