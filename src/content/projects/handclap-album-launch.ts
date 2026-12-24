import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/handclap-album-launch/.
export const project: Project = {
  slug: "handclap-album-launch",
  title: "Hand Clap Album Launch",
  section: "installation",
  year: "2026",
  date: "22 May 2026, Naarm / Melbourne",
  credits: ["Client: Hand Clap", "Album launch visuals"],
  weight: 0.6,
  summary:
    "Visual design for the launch of Hand Clap's album “Upon Reflection”, Nicholas Building, Naarm / Melbourne.",
  role: "Concert visual design",
  categories: ["Performance", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/handclap-album-launch/03.jpg" },
    { src: "/images/projects/handclap-album-launch/01.jpg", caption: "Render" },
    { video: "/videos/projects/handclap-album-launch/projection-2.mp4", caption: "Projected in the room" },
    { video: "/videos/projects/handclap-album-launch/render-2.mp4", caption: "Render" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design for the album launch of Hand Clap, whose practice sits at the crossroads of ambient music, electronic experimentation, string composition, and visual art. Naarm / Melbourne.",
      ],
    },
  ],
};
