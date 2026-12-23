import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/thread-asia-tour/.
export const project: Project = {
  slug: "thread-asia-tour",
  title: "Thread Asia Tour",
  section: "installation",
  year: "2026",
  date: "October 2026, Chengdu, China",
  credits: ["Client: Thread"],
  weight: 0.6,
  summary:
    "Visual and lighting design for Thread's Asia dates, including Chengdu.",
  role: "Visual and lighting design",
  categories: ["Tour", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/thread-asia-tour/01.jpg", caption: "Projection, Chengdu" },
    { video: "/videos/projects/thread-asia-tour/projection.mp4", caption: "Projection, Chengdu" },
    { src: "/images/projects/thread-asia-tour/02.jpg", caption: "Chengdu" },
    { video: "/videos/projects/thread-asia-tour/club.mp4", caption: "Chengdu" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual and lighting design for Thread's Asia dates in 2026, including Chengdu in October.",
      ],
    },
  ],
};
