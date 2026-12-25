import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/pitch-2026/.
export const project: Project = {
  slug: "pitch-2026",
  soon: true,
  title: "Pitch Music & Arts 2026",
  section: "installation",
  year: "2026",
  date: "March 2026, Grampian Plains, Victoria",
  credits: ["Client: Pitch Music & Arts", "Visuals for Far from God, Close to Heaven, and for Second Skin"],
  weight: 0.7,
  summary:
    "Visual design and live performance at Pitch Music & Arts 2026, Grampian Plains, Victoria, including sets with Far from God, Close to Heaven and with Second Skin.",
  role: "Visual design, live performance",
  categories: ["Festival", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { video: "/videos/projects/pitch-2026/ffg-1.mp4", caption: "Render, Far from God, Close to Heaven" },
    { video: "/videos/projects/pitch-2026/ffg-2.mp4", caption: "Render, Far from God, Close to Heaven" },
    { src: "/images/projects/pitch-2026/03.jpg", caption: "Visuals desk, 7 March" },
    { video: "/videos/projects/pitch-2026/pavilion-blue.mp4" },
    { src: "/images/projects/pitch-2026/02.jpg" },
    { video: "/videos/projects/pitch-2026/installation.mp4" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design and live performance at Pitch Music & Arts 2026, Grampian Plains, Victoria, including sets with Far from God, Close to Heaven and with Second Skin.",
      ],
    },
  ],
};
