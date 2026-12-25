import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/topia-festival/.
export const project: Project = {
  slug: "topia-festival",
  title: "TOPIA Festival, Main Stage",
  section: "installation",
  year: "2025",
  date: "September 2025, Naarm / Melbourne",
  credits: ["Client: TESSELATE", "Visuals for PGZ", "Abbotsford Convent, Naarm / Melbourne"],
  weight: 0.7,
  summary:
    "Live visual design for PGZ's set on the main stage of TESSELATE's TOPIA Festival, Abbotsford Convent, Naarm / Melbourne.",
  role: "Visual design, live performance",
  categories: ["Festival", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { video: "/videos/projects/topia-festival/front-3.mp4" },
    { src: "/images/projects/topia-festival/04.jpg" },
    { src: "/images/projects/topia-festival/01.jpg" },
    { src: "/images/projects/topia-festival/02.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Live visual design for PGZ's set on the main stage of TESSELATE's TOPIA Festival, Abbotsford Convent, Naarm / Melbourne. The visuals were projected onto fabric hung around the stage.",
      ],
    },
  ],
};
