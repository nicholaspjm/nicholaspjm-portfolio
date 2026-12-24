import type { Project } from "@/types/content";

// Media auto-associates from content/personal explorations/autumn-contemplations/.
// Summary and text are editable in the studio (work.autumn-contemplations.*).
export const project: Project = {
  slug: "autumn-contemplations",
  title: "Autumn Contemplations",
  section: "sketch",
  year: "2024",
  date: "2024",
  credits: ["Self-initiated"],
  weight: 0.5,
  summary:
    "A series of real-time studies: slow, organic systems in an autumn palette.",
  role: "Generative series",
  categories: ["Personal", "Real-time"],
  tags: ["TouchDesigner", "GLSL"],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "A series of real-time studies: slow, organic systems in an autumn palette.",
      ],
    },
  ],
};
