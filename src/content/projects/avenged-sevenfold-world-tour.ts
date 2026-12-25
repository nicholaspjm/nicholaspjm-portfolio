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
    "Visual design for Avenged Sevenfold's 2026 world tour, made for the production company See You Later.",
  role: "Visual design",
  categories: ["Tour", "Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { video: "/videos/projects/avenged-sevenfold-world-tour/on-stage.mp4", caption: "On stage" },
    { video: "/videos/projects/avenged-sevenfold-world-tour/render-1.mp4", caption: "Render" },
    { video: "/videos/projects/avenged-sevenfold-world-tour/render-2.mp4", caption: "Render" },
    { video: "/videos/projects/avenged-sevenfold-world-tour/render-3.mp4", caption: "Render" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design for Avenged Sevenfold's 2026 world tour, made for the production company See You Later. I designed the visuals for “So Far Away”, and built custom TouchDesigner tools for “Cosmic”.",
        "The visuals are particle systems built with POPs in TouchDesigner, finished with custom post-processing. The brief asked for something ethereal. I used symmetry to pull the particles into sigil-like forms closer to the band's own imagery, and bokeh to isolate single strands, so the softness of the song stayed.",
      ],
    },
  ],
};
