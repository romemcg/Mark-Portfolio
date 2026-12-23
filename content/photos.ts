// Framing data for my own photographs. focal is the point to keep in view when a frame has to crop.
export type Photo = { id: string; alt: string; width: number; height: number; focal: string; fit?: "cover" | "contain" };
export const photos: Photo[] = [
  { id: "mark-travel", alt: "Mark travelling, in a cream hoodie", width: 900, height: 1125, focal: "50% 28%" },
  { id: "mark-lounge", alt: "Mark in a grey suit, seated with a coffee", width: 900, height: 1200, focal: "48% 30%" },
  { id: "mark-night", alt: "Mark in a blue T-shirt on a city evening", width: 900, height: 1197, focal: "45% 26%" },
  { id: "mark-venue", alt: "Mark standing outside a glass building", width: 900, height: 1200, focal: "50% 62%" },
  { id: "mark-about", alt: "Mark in a dark suit in an office", width: 900, height: 900, focal: "52% 20%" },
];
