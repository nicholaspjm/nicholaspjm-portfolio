import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/topia-festival/.
export const project: Project = {
  slug: "topia-festival",
  title: "TOPIA Festival, Main Stage",
  section: "installation",
  year: "2025",
  date: "September 2025, Naarm / Melbourne",
  credits: ["Client: TESSELATE", "Abbotsford Convent, Naarm / Melbourne"],
  weight: 0.7,
  summary:
    "Visual design and live performance for the main stage of TESSELATE's TOPIA Festival, Abbotsford Convent.",
  role: "Visual design, live performance",
  categories: ["Festival", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/topia-festival/01.jpg" },
    { video: "/videos/projects/topia-festival/fabric-1.mp4" },
    { src: "/images/projects/topia-festival/02.jpg" },
    { video: "/videos/projects/topia-festival/main-stage.mp4" },
    { video: "/videos/projects/topia-festival/side-stage.mp4" },
    { video: "/videos/projects/topia-festival/fabric-2.mp4" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design and live performance for the main stage of TESSELATE's TOPIA Festival at Abbotsford Convent, Naarm / Melbourne, on 26 September 2025. The visuals were projected onto fabric hung around the stage.",
      ],
    },
  ],
};
