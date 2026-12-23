import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/ryozenji-temple/.
export const project: Project = {
  slug: "ryozenji-temple",
  title: "Ryozenji Temple",
  section: "installation",
  year: "2026",
  date: "November 2026, Shizuoka, Japan",
  credits: ["Ryozenji temple, Shizuoka"],
  weight: 0.75,
  summary:
    "Live visual performance at Ryozenji temple, Shizuoka, Japan.",
  role: "Live visuals",
  categories: ["Performance", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/ryozenji-temple/01.jpg", caption: "The screens from outside the hall" },
    { video: "/videos/projects/ryozenji-temple/screens-2.mp4", caption: "Projection on the screens" },
    { src: "/images/projects/ryozenji-temple/02.jpg", caption: "Setting up the night before" },
    { video: "/videos/projects/ryozenji-temple/screens-1.mp4", caption: "Projection on the screens" },
    { src: "/images/projects/ryozenji-temple/04.jpg", caption: "During the performance" },
    { video: "/videos/projects/ryozenji-temple/during-the-set.mp4", caption: "During the performance" },
    { src: "/images/projects/ryozenji-temple/03.jpg", caption: "Testing in the hall" },
    { src: "/images/projects/ryozenji-temple/05.jpg", caption: "The hall through the doors" },
    { src: "/images/projects/ryozenji-temple/06.jpg", caption: "The temple at night" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "A live visual performance at Ryozenji temple in Shizuoka, Japan, on 15 November 2026. The visuals were projected onto screens hung inside the temple hall.",
      ],
    },
  ],
};
