import type { Project } from "@/types/content";

// Promoted from the Cargo import (see docs/cargo-import.md). Photos
// auto-associate from public/images/projects/atmos-norla-dome/.
export const project: Project = {
  slug: "atmos-norla-dome",
  title: "Atmos, Norla Dome",
  section: "installation",
  year: "2024",
  date: "2024, Naarm / Melbourne",
  credits: ["Client: Atmos", "Norla Dome", "Projection-mapped visuals", "With Steph Judd"],
  weight: 0.6,
  summary:
    "Projection-mapped visual design for Atmos, performed live inside the Norla Dome, Naarm / Melbourne.",
  role: "Visual design, live performance",
  categories: ["Live Visuals", "Projection Mapping"],
  tags: ["TouchDesigner"],
  images: [
    { video: "/videos/projects/atmos-norla-dome/img-1123.mp4", caption: "Norla Dome" },
    { src: "/images/projects/atmos-norla-dome/03.jpg", caption: "Norla Dome" },
    { src: "/images/projects/atmos-norla-dome/04.jpg", caption: "Norla Dome" },
    { video: "/videos/projects/atmos-norla-dome/img-1141.mp4", caption: "Norla Dome" },
    { src: "/images/projects/atmos-norla-dome/05.jpg", caption: "Norla Dome" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "For Atmos, I mapped multiple projects onto the curved surface of the Norla Dome to create an immersive experience, with all visuals captured and performed live in real time.",
      ],
    },
  ],
};
