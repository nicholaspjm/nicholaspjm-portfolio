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
    "Visuals for Hand Clap's album launch, Naarm / Melbourne.",
  role: "Live visuals",
  categories: ["Performance", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/handclap-album-launch/02.jpg" },
    { src: "/images/projects/handclap-album-launch/03.jpg" },
    { video: "/videos/projects/handclap-album-launch/projection-1.mp4", caption: "Projected in the room" },
    { video: "/videos/projects/handclap-album-launch/render-1.mp4", caption: "Render" },
    { src: "/images/projects/handclap-album-launch/01.jpg", caption: "Render" },
    { video: "/videos/projects/handclap-album-launch/projection-2.mp4", caption: "Projected in the room" },
    { video: "/videos/projects/handclap-album-launch/render-2.mp4", caption: "Render" },
    { src: "/images/projects/handclap-album-launch/04.jpg" },
    { src: "/images/projects/handclap-album-launch/05.jpg" },
    { src: "/images/projects/handclap-album-launch/06.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visuals for the launch of “Upon Reflection”, the album by Hand Clap, whose practice sits at the crossroads of ambient music, electronic experimentation, string composition, and visual art. Nicholas Building, Naarm / Melbourne.",
      ],
    },
  ],
};
