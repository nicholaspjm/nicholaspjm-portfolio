import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/nu-saul-williams/.
export const project: Project = {
  slug: "nu-saul-williams",
  title: "Nū, Opening for Saul Williams",
  section: "installation",
  year: "2026",
  date: "June 2026, Naarm / Melbourne",
  credits: ["Client: Nū", "Opening for Saul Williams meets Carlos Niño & Friends", "Melbourne Recital Centre, RISING"],
  weight: 0.7,
  summary:
    "Visual design for Nū's opening performance for Saul Williams meets Carlos Niño & Friends at Melbourne Recital Centre, RISING 2026.",
  role: "Concert visual design",
  categories: ["Performance", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/nu-saul-williams/01.jpg", caption: "Soundcheck, Melbourne Recital Centre" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design for Nū's opening performance for Saul Williams meets Carlos Niño & Friends at Melbourne Recital Centre, part of RISING 2026, Naarm / Melbourne.",
      ],
    },
  ],
};
