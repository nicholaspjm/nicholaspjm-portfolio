import type { Project } from "@/types/content";

export const project: Project = {
  slug: "dream-deposit",
  title: "Dream Deposit",
  section: "software",
  year: "2026",
  date: "2026, in the browser",
  credits: ["Client: Nabii"],
  weight: 0.55,
  summary:
    "Website and projection for Nabii's installation. Visitors type in a dream and it joins a shared archive.",
  role: "Web development, projection design",
  categories: ["Tool", "Installation"],
  tags: ["JavaScript", "Cloudflare Workers"],
  links: [
    { href: "https://nicholaspjm.github.io/dream-deposit-live/", label: "open" },
    { href: "https://nicholaspjm.github.io/dream-deposit-live/jar.html", label: "dream jar" },
  ],
  images: [
    { src: "/images/projects/dream-deposit/01.jpg" },
    { src: "/images/projects/dream-deposit/02.jpg" },
    { src: "/images/projects/dream-deposit/03.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Website and projection for Nabii's installation. Visitors type in a dream and it joins a shared archive: it runs across the site, drops into a jar projected in the room, and prints on a receipt.",
      ],
    },
  ],
};
