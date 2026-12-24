import type { Project } from "@/types/content";

export const project: Project = {
  slug: "nike-air-liquid-max",
  title: "Nike Air Liquid Max",
  year: "2026",
  date: "2026",
  credits: ["Client: Nike", "Campaign: Air Liquid Max launch"],
  weight: 0.9,
  summary:
    "Visual effects for Nike's Air Liquid Max launch commercial, built with Gaussian splats.",
  role: "Visual effects, visual design",
  categories: ["Commercial", "VFX"],
  tags: ["Gaussian Splat", "TouchDesigner"],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual effects for Nike's Air Liquid Max launch commercial. Hero environments and product treatments built from photogrammetric splats and rendered into the campaign film.",
      ],
    },
  ],
};
