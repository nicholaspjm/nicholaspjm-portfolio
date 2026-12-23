import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/nu-meredith/.
export const project: Project = {
  slug: "nu-meredith",
  title: "Nū at Meredith Music Festival",
  section: "installation",
  year: "2026",
  date: "December 2026, Meredith, Victoria",
  credits: ["Client: Nū", "Meredith Music Festival, Supernatural Amphitheatre"],
  weight: 0.7,
  summary:
    "Live visuals for Nū's Sunday morning set at Meredith Music Festival 2026.",
  role: "Live visuals",
  categories: ["Festival", "Performance", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/nu-meredith/01.jpg", caption: "During the set" },
    { video: "/videos/projects/nu-meredith/stage-1.mp4", caption: "During the set" },
    { video: "/videos/projects/nu-meredith/stage-2.mp4", caption: "During the set" },
    { src: "/images/projects/nu-meredith/02.jpg", caption: "The stage from the video desk, before the set" },
    { src: "/images/projects/nu-meredith/03.jpg", caption: "The video desk" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Live visuals for Nū's Sunday morning set at Meredith Music Festival 2026. The set ran in full daylight, with the visuals played live from the video desk facing the stage.",
      ],
    },
  ],
};
