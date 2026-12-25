import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/reptant/.
export const project: Project = {
  slug: "reptant",
  title: "Visual Design for Reptant",
  section: "installation",
  year: "2025",
  date: "2025",
  credits: ["Client: Reptant", "1800Play"],
  weight: 0.6,
  summary:
    "Live visual design for Reptant at Sub Club, Naarm / Melbourne, commissioned by 1800Play.",
  role: "Live visual design",
  categories: ["Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { video: "/videos/projects/reptant/render-1.mp4", caption: "Render" },
    { src: "/images/projects/reptant/01.jpg", caption: "Render" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Live visual design for Reptant at Sub Club, Naarm / Melbourne, commissioned by 1800Play. It is one of several nights I have made visuals for with them.",
      ],
    },
  ],
};
