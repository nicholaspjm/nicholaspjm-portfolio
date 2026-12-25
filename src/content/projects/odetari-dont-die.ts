import type { Project } from "@/types/content";

export const project: Project = {
  slug: "odetari-dont-die",
  title: "DON'T DIE, Odetari ft. SOYEON",
  year: "2026",
  date: "March 2026",
  credits: ["Client: Odetari", "Featuring SOYEON of (G)I-DLE", "Official music video"],
  weight: 0.8,
  summary:
    "Visual effects for Odetari's official music video for “DON'T DIE”, featuring SOYEON of (G)I-DLE.",
  role: "Visual effects",
  categories: ["Music Video", "VFX"],
  tags: ["TouchDesigner"],
  links: [{ href: "https://youtu.be/h3FZlwFDwy4", label: "official video" }],
  images: [
    {
      youtube: "h3FZlwFDwy4",
      caption: "DON'T DIE, official music video",
    },
    { src: "/images/projects/odetari-dont-die/01.jpg", caption: "Particle render from a 3D scan" },
    { src: "/images/projects/odetari-dont-die/02.jpg", caption: "Particle render from a 3D scan" },
    { src: "/images/projects/odetari-dont-die/03.jpg", caption: "Particle render from a 3D scan" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual effects for Odetari's official music video for “DON'T DIE”, featuring SOYEON of (G)I-DLE.",
      ],
    },
    {
      kind: "embed",
      url: "https://www.youtube.com/embed/h3FZlwFDwy4",
      caption: "DON'T DIE, official music video",
    },
  ],
};
