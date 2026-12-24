import type { Project } from "@/types/content";

// Stub built from CV facts. Add media / fuller text when ready, then remove
// `unlisted` to surface it in the installation & performance list as well.
export const project: Project = {
  slug: "a3-festival",
  title: "A3 Festival 2025",
  section: "installation",
  year: "2025",
  date: "November 2025, Lardner Park, Victoria",
  credits: ["Client: A3 Festival", "Main-stage visual design and live performance"],
  weight: 0.75,
  summary:
    "Main-stage visual design and live performance for A3 Festival 2025, Lardner Park, Victoria.",
  role: "Visual design, live performance",
  categories: ["Festival", "Live Visuals"],
  tags: ["TouchDesigner"],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Main-stage visual design and live performance for A3 Festival 2025, Lardner Park, Victoria.",
      ],
    },
  ],
};
