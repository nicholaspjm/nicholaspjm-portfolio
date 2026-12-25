import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/ryozenji-temple/.
export const project: Project = {
  slug: "ryozenji-temple",
  title: "Gokuraku Onkyokai (極楽音響会)",
  section: "installation",
  year: "2026",
  date: "15 November 2026, Ryozenji Temple, Fujieda, Japan",
  credits: ["Visuals and lighting with Soujin Okada"],
  weight: 0.75,
  summary:
    "Live visuals and lighting for Gokuraku Onkyokai (極楽音響会), a night of music at Ryozenji Temple, Fujieda, Japan.",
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
        "Live visuals and lighting for Gokuraku Onkyokai (極楽音響会), a night of music at Ryozenji Temple, Fujieda, Japan. It came about through a friend, Soujin Okada. We met in 2025 and decided to make an event together, and he had the rare chance to host one inside the temple.",
        "The aim was to respect the history and sacredness of the space while inviting people, especially a new generation, to meet it in a new way. The visuals and lighting were there to support that.",
        "I performed a live audiovisual set with Second Skin, and ran visuals and lighting in the main room for the whole evening. We placed lights around the temple and hung transparent sheets through the hall. The sheets carried the visuals and also worked as lights themselves, in sync with everything else.",
        "There was no fixed visual design to follow. Much of the night was improvised, working out as we went what a party in a temple could be.",
      ],
    },
  ],
};
