import type { Project } from "@/types/content";

// Media auto-associates from content/commissions/avenged-sevenfold-world-tour/.
export const project: Project = {
  slug: "avenged-sevenfold-world-tour",
  title: "Avenged Sevenfold World Tour",
  year: "2026",
  date: "2026",
  credits: ["Client: Avenged Sevenfold", "Production: See You Later"],
  weight: 0.9,
  summary:
    "Visuals for Avenged Sevenfold's 2026 world tour, including Rock in Rio.",
  role: "Visual design",
  categories: ["Tour", "Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { video: "/videos/projects/avenged-sevenfold-world-tour/on-stage.mp4", caption: "On stage" },
    { src: "/images/projects/avenged-sevenfold-world-tour/01.jpg", caption: "Render" },
    { video: "/videos/projects/avenged-sevenfold-world-tour/render-1.mp4", caption: "Render" },
    { video: "/videos/projects/avenged-sevenfold-world-tour/render-2.mp4", caption: "Render" },
    { video: "/videos/projects/avenged-sevenfold-world-tour/render-3.mp4", caption: "Render" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visuals for Avenged Sevenfold's 2026 world tour, including Rock in Rio on 5 September. Made for the production company See You Later, and built in TouchDesigner.",
      ],
    },
  ],
};
