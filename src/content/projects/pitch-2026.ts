import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/pitch-2026/.
export const project: Project = {
  slug: "pitch-2026",
  title: "Pitch Music & Arts 2026",
  section: "installation",
  year: "2026",
  date: "March 2026, Grampian Plains, Victoria",
  credits: [
    "Client: Pitch Music & Arts",
    "Second Skin: Escape the Dream State",
    "Dark Matter, with Jye G",
    "Far from God, Close to Heaven, with Jye G: Ethereal Temperance",
  ],
  weight: 0.7,
  summary:
    "Visual design and live performance across three sets in the Pavilion at Pitch Music & Arts 2026, Grampian Plains, Victoria.",
  role: "Visual design, live performance",
  categories: ["Festival", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { video: "/videos/projects/pitch-2026/ffg-1.mp4", caption: "Render, Far from God, Close to Heaven" },
    { video: "/videos/projects/pitch-2026/ffg-2.mp4", caption: "Render, Far from God, Close to Heaven" },
    { src: "/images/projects/pitch-2026/03.jpg", caption: "Visuals desk, 7 March" },
    { src: "/images/projects/pitch-2026/02.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design and live performance across three sets in the Pavilion at Pitch Music & Arts 2026, Grampian Plains, Victoria.",
        "I designed visuals for Second Skin's set. For “Dark Matter”, a collaboration with Jye G, 3D scans were translated into live visuals. With Far from God, Close to Heaven, I performed a live audiovisual set in TouchDesigner.",
      ],
    },
  ],
};
