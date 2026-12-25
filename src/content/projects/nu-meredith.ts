import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/nu-meredith/.
export const project: Project = {
  slug: "nu-meredith",
  soon: true,
  title: "Nū at Meredith Music Festival",
  section: "installation",
  year: "2026",
  date: "December 2026, Meredith, Victoria",
  credits: ["Client: Nū", "Meredith Music Festival, Supernatural Amphitheatre"],
  weight: 0.7,
  summary:
    "Visual design for Nū's performance at Meredith Music Festival 2026.",
  role: "Concert visual design",
  categories: ["Festival", "Performance", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/nu-meredith/01.jpg", caption: "During the performance" },
    { video: "/videos/projects/nu-meredith/stage-1.mp4", caption: "During the performance" },
    { video: "/videos/projects/nu-meredith/show-green.mp4", caption: "From the show visuals" },
    { video: "/videos/projects/nu-meredith/show-stripes.mp4", caption: "From the show visuals" },
    { video: "/videos/projects/nu-meredith/show-sun.mp4", caption: "From the show visuals" },
    { video: "/videos/projects/nu-meredith/show-pink.mp4", caption: "From the show visuals" },
    { video: "/videos/projects/nu-meredith/show-forest.mp4", caption: "From the show visuals" },
    { video: "/videos/projects/nu-meredith/show-sea.mp4", caption: "From the show visuals" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design for Nū's performance at Meredith Music Festival 2026. The performance took place in full daylight, with the visuals played live from the video desk facing the stage.",
      ],
    },
  ],
};
