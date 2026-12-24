import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/pitch-2026/.
export const project: Project = {
  slug: "pitch-2026",
  soon: true,
  title: "Pitch Music & Arts 2026",
  section: "installation",
  year: "2026",
  date: "March 2026, Grampian Plains, Victoria",
  credits: ["Client: Pitch Music & Arts"],
  weight: 0.7,
  summary:
    "Visual design and solo live performance at Pitch Music & Arts 2026, Grampian Plains, Victoria.",
  role: "Visual design, live performance",
  categories: ["Festival", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/pitch-2026/02.jpg" },
    { video: "/videos/projects/pitch-2026/installation.mp4" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design and solo live performance at Pitch Music & Arts 2026, Grampian Plains, Victoria.",
      ],
    },
  ],
};
