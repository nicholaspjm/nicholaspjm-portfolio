import type { Project } from "@/types/content";

export const project: Project = {
  slug: "patchplot",
  title: "patchplot",
  section: "software",
  year: "2026",
  date: "2026, in the browser",
  credits: [],
  weight: 0.55,
  summary:
    "Lighting plan software for clubs and small venues.",
  role: "Software development",
  categories: ["Tool"],
  tags: ["JavaScript", "SVG"],
  links: [
    { href: "https://nicholaspjm.github.io/patchplot/", label: "open" },
    { href: "https://github.com/nicholaspjm/patchplot", label: "github" },
  ],
  images: [
    { src: "/images/projects/patchplot/01.jpg" },
    { src: "/images/projects/patchplot/02.jpg" },
    { src: "/images/projects/patchplot/03.jpg" },
    { src: "/images/projects/patchplot/04.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Lighting plan software for clubs and small venues. Fixtures are placed on a scale plan with their DMX addresses and cable runs. Address conflicts are flagged, and the plan exports as a patch sheet or a drawing.",
      ],
    },
  ],
};
