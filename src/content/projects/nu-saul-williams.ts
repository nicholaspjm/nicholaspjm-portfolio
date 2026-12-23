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
    "Live visuals for Nū's opening set for Saul Williams meets Carlos Niño & Friends at Melbourne Recital Centre, RISING 2026.",
  role: "Live visuals",
  categories: ["Performance", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/nu-saul-williams/01.jpg", caption: "Soundcheck, Melbourne Recital Centre" },
    { src: "/images/projects/nu-saul-williams/02.jpg", caption: "The stage from the visuals desk" },
    { src: "/images/projects/nu-saul-williams/03.jpg", caption: "The visuals desk" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Live visuals for Nū's opening set for Saul Williams meets Carlos Niño & Friends at Melbourne Recital Centre, on 5 June 2026, part of RISING.",
      ],
    },
  ],
};
