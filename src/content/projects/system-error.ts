import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/system-error/.
export const project: Project = {
  slug: "system-error",
  title: "SYS_ERROR",
  section: "installation",
  year: "2026",
  date: "July 2026, Naarm / Melbourne",
  credits: ["Client: Platform Presents", "The Industrique, Naarm / Melbourne"],
  weight: 0.7,
  summary:
    "Visuals for Platform Presents' SYS_ERROR at The Industrique, Naarm / Melbourne.",
  role: "Live visuals",
  categories: ["Club", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/system-error/01.jpg" },
    { src: "/images/projects/system-error/04.jpg" },
    { video: "/videos/projects/system-error/crowd.mp4" },
    { src: "/images/projects/system-error/02.jpg", caption: "Detail of the screen" },
    { src: "/images/projects/system-error/03.jpg" },
    { src: "/images/projects/system-error/05.jpg" },
    { video: "/videos/projects/system-error/stage.mp4" },
    { src: "/images/projects/system-error/06.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visuals for SYS_ERROR, an event by Platform Presents at The Industrique, Naarm / Melbourne, on 17 July 2026.",
      ],
    },
  ],
};
