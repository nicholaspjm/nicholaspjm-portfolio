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
        "Visual design for Nū's performance at Meredith Music Festival 2026, played live in full daylight.",
        "The visuals were soft and slow, one continuous image that moved between a few different aesthetics drawn from her vision for the set. Footage from her short film was worked into it.",
        "Nū's live code was brought into the festival's screen system and shown over the camera feed on the side screens. At times the visuals pulled back and left the code on its own.",
      ],
    },
  ],
};
