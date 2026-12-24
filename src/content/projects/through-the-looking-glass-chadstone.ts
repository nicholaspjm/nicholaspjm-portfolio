import type { Project } from "@/types/content";

// Media auto-associates from the project's content folder in selected works.
export const project: Project = {
  slug: "through-the-looking-glass-chadstone",
  title: "Through the Looking Glass, Chadstone",
  section: "installation",
  year: "2026",
  date: "June–July 2026, Naarm / Melbourne",
  credits: ["Client: Chadstone", "Light to Night festival", "In collaboration with Dean Norton and Studio John Fish"],
  weight: 0.85,
  summary:
    "A large-scale reactive light environment for Chadstone, Naarm / Melbourne.",
  role: "Concept, visual design",
  categories: ["Installation", "Interactive"],
  tags: ["TouchDesigner"],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "A large-scale reactive light environment for Chadstone, Naarm / Melbourne.",
      ],
    },
  ],
};
