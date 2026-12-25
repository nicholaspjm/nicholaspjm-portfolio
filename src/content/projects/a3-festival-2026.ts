import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/a3-festival-2026/.
export const project: Project = {
  slug: "a3-festival-2026",
  title: "A3 Festival 2026",
  section: "installation",
  year: "2026",
  date: "November 2026, Lardner Park, Victoria",
  credits: ["Client: A3 Festival", "Screens and lasers with Joli Boardman", "Stage design: Studio John Fish", "LED wall and six LED towers"],
  weight: 0.75,
  summary:
    "Visual design, lasers and live performance for the main stage of A3 Festival 2026, Lardner Park, Victoria.",
  role: "Visual design, live performance",
  categories: ["Festival", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/a3-festival-2026/01.jpg", caption: "The wall and towers from the desk" },
    { src: "/images/projects/a3-festival-2026/02.jpg", caption: "Opening night" },
    { src: "/images/projects/a3-festival-2026/05.jpg", caption: "Towers through haze" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design, lasers and live performance for the main stage of A3 Festival 2026, Lardner Park, Victoria, across all three days. Joli Boardman and I designed the screen content and ran the lasers, for a stage by Studio John Fish.",
        "We developed a few core identities for the stage. Mine took on a data aesthetic, as a contrast to the more fluid designs. Earlier in each day we played with real-time systems, and later we moved into laser looks that carried on into the screens.",
        "The whole show ran from TouchDesigner, with the lasers sent out to BEYOND, so lasers and screens stayed in sync.",
      ],
    },
  ],
};
