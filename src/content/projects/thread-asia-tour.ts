import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/thread-asia-tour/.
export const project: Project = {
  slug: "thread-asia-tour",
  title: "Thread Asia Tour",
  section: "installation",
  year: "2026",
  date: "October 2026, Shanghai and Chengdu, China",
  credits: ["Client: Thread"],
  weight: 0.6,
  summary:
    "Lighting and live visual design for Thread's 2026 Asia tour, including Wigwam in Shanghai and a night in Chengdu.",
  role: "Lighting and live visual design",
  categories: ["Tour", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/thread-asia-tour/shanghai-1.jpg" },
    { video: "/videos/projects/thread-asia-tour/shanghai-specks.mp4" },
    { src: "/images/projects/thread-asia-tour/shanghai-2.jpg" },
    { video: "/videos/projects/thread-asia-tour/shanghai-projection.mp4" },
    { video: "/videos/projects/thread-asia-tour/shanghai-patterns.mp4" },
    { src: "/images/projects/thread-asia-tour/shanghai-3.jpg" },
    { src: "/images/projects/thread-asia-tour/01.jpg" },
    { video: "/videos/projects/thread-asia-tour/club.mp4" },
    { video: "/videos/projects/thread-asia-tour/purple.mp4" },
    { video: "/videos/projects/thread-asia-tour/red.mp4" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Lighting and live visual design for Thread's 2026 Asia tour, including Wigwam in Shanghai and a night in Chengdu.",
      ],
    },
  ],
};
