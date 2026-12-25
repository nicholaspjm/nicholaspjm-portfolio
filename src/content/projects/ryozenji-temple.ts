import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/ryozenji-temple/.
export const project: Project = {
  slug: "ryozenji-temple",
  soon: true,
  title: "Gokuraku Onkyokai (極楽音響会)",
  section: "installation",
  year: "2026",
  date: "15 November 2026, Ryozenji Temple, Fujieda, Japan",
  credits: ["Visuals and lighting with Soujin Okada"],
  weight: 0.75,
  summary:
    "Live visuals and lighting for Gokuraku Onkyokai (極楽音響会) at Ryozenji Temple, Fujieda, Japan.",
  role: "Live visuals and lighting",
  categories: ["Performance", "Live Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { src: "/images/projects/ryozenji-temple/05.jpg", caption: "The hall through the doors" },
    { src: "/images/projects/ryozenji-temple/01.jpg", caption: "The screens from outside the hall" },
    { video: "/videos/projects/ryozenji-temple/screens-1.mp4", caption: "Projection on the screens" },
    { src: "/images/projects/ryozenji-temple/04.jpg", caption: "During the performance" },
    { video: "/videos/projects/ryozenji-temple/during-the-set.mp4", caption: "During the performance" },
    { src: "/images/projects/ryozenji-temple/02.jpg", caption: "Setting up the night before" },
    { src: "/images/projects/ryozenji-temple/06.jpg", caption: "The temple at night" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Live visuals and lighting, with Soujin Okada, for Gokuraku Onkyokai (極楽音響会) at Ryozenji Temple in Fujieda, Japan, on 15 November 2026. The visuals were projected onto screens hung inside the temple hall.",
      ],
    },
  ],
};
