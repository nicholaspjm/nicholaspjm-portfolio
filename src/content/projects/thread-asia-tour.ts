import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/thread-asia-tour/.
export const project: Project = {
  slug: "thread-asia-tour",
  soon: true,
  title: "Thread Asia Tour",
  section: "installation",
  year: "2026",
  date: "October 2026, Chengdu, China",
  credits: ["Client: Thread"],
  weight: 0.6,
  summary:
    "Visual design and lighting for Thread's Asia dates, including Chengdu.",
  role: "Visual design and lighting",
  categories: ["Tour", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/thread-asia-tour/01.jpg", caption: "Projection, Chengdu" },
    { video: "/videos/projects/thread-asia-tour/club.mp4", caption: "Lighting, Chengdu" },
    { src: "/images/projects/thread-asia-tour/03.jpg", caption: "Lighting desk, Chengdu" },
    { video: "/videos/projects/thread-asia-tour/purple.mp4", caption: "Lighting, Chengdu" },
    { video: "/videos/projects/thread-asia-tour/teal.mp4", caption: "Lighting, Chengdu" },
    { video: "/videos/projects/thread-asia-tour/projection.mp4", caption: "Projection, Chengdu" },
    { src: "/images/projects/thread-asia-tour/04.jpg", caption: "The room before opening" },
    { src: "/images/projects/thread-asia-tour/05.jpg", caption: "Lighting, Chengdu" },
    { video: "/videos/projects/thread-asia-tour/red.mp4", caption: "Lighting, Chengdu" },
    { video: "/videos/projects/thread-asia-tour/morning.mp4", caption: "Lighting, Chengdu" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design and lighting for Thread's Asia dates in 2026, including Chengdu in October.",
      ],
    },
  ],
};
