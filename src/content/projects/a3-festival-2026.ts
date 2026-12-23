import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/a3-festival-2026/.
export const project: Project = {
  slug: "a3-festival-2026",
  title: "A3 Festival 2026",
  section: "installation",
  year: "2026",
  date: "November 2026, Lardner Park, Victoria",
  credits: ["Client: A3 Festival", "In collaboration with Joli Boardman and Studio John Fish", "LED wall and six LED towers"],
  weight: 0.75,
  summary:
    "Live visuals for an LED wall and six LED towers at A3 Festival 2026, Lardner Park, Victoria.",
  role: "Visual design, live performance",
  categories: ["Festival", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/a3-festival-2026/01.jpg", caption: "The wall and towers from the desk" },
    { src: "/images/projects/a3-festival-2026/02.jpg", caption: "Opening night" },
    { src: "/images/projects/a3-festival-2026/03.jpg", caption: "The stage after close" },
    { src: "/images/projects/a3-festival-2026/04.jpg", caption: "Towers in the rain" },
    { src: "/images/projects/a3-festival-2026/05.jpg", caption: "Towers through haze" },
    { src: "/images/projects/a3-festival-2026/06.jpg", caption: "The visuals desk" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Live visuals for an LED wall and six LED towers at A3 Festival 2026, Lardner Park, Victoria, made in collaboration with Joli Boardman and Studio John Fish.",
        "The visuals were built in TouchDesigner and mapped across the wall and towers as one canvas, so a single image could run the full width of the stage and out into the crowd. They were played live from the desk across the weekend.",
      ],
    },
  ],
};
