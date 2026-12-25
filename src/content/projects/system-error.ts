import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/system-error/.
export const project: Project = {
  slug: "system-error",
  title: "SYS_ERROR",
  section: "installation",
  year: "2026",
  date: "July 2026, Naarm / Melbourne",
  credits: ["Client: Platform Presents", "The Industrique, Naarm / Melbourne", "Set and lighting: Jessica Dang"],
  weight: 0.7,
  summary:
    "Lead visual design for SYS_ERROR, a live audiovisual party by Platform Presents at The Industrique, Naarm / Melbourne.",
  role: "Lead visual and spatial design",
  categories: ["Club", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/system-error/01.jpg" },
    { video: "/videos/projects/system-error/render-tunnel.mp4", caption: "Render" },
    { src: "/images/projects/system-error/04.jpg" },
    { video: "/videos/projects/system-error/crowd.mp4" },
    { video: "/videos/projects/system-error/render-red.mp4", caption: "Render" },
    { src: "/images/projects/system-error/02.jpg", caption: "Detail of the screen" },
    { src: "/images/projects/system-error/03.jpg" },
    { video: "/videos/projects/system-error/render-tables.mp4", caption: "Render" },
    { src: "/images/projects/system-error/05.jpg" },
    { video: "/videos/projects/system-error/stage.mp4" },
    { video: "/videos/projects/system-error/render-points.mp4", caption: "Render" },
    { src: "/images/projects/system-error/06.jpg" },
    { video: "/videos/projects/system-error/render-scope.mp4", caption: "Render" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Lead visual design for SYS_ERROR, a live audiovisual party by Platform Presents at The Industrique, Naarm / Melbourne. I performed visuals on a large LED screen for the whole night, following the music and the room. Jessica Dang designed the set and lighting.",
        "It was the first set where I fully developed a data-driven look. Live 3D scans of the venue were warped into the visuals.",
      ],
    },
  ],
};
