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
  ],
  images: [
    { src: "/images/projects/dream-deposit/03.jpg", caption: "Opening window" },
    { src: "/images/projects/dream-deposit/01.jpg", caption: "The site" },
    { video: "/videos/projects/dream-deposit/ticket-printer.mp4", caption: "A dream is sent and its ticket prints" },
    { src: "/images/projects/dream-deposit/04.jpg", caption: "Printed ticket" },
    { src: "/images/projects/dream-deposit/05.jpg", caption: "Printed ticket" },
    { src: "/images/projects/dream-deposit/06.jpg", caption: "Printed tickets" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Website and projection for Nabii's installation. Visitors type in a dream and it joins a shared archive: it runs across the site and prints on a ticket.",
      ],
    },
  ],
};
