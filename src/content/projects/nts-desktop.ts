import type { Project } from "@/types/content";

export const project: Project = {
  slug: "nts-desktop",
  title: "NTS Desktop",
  section: "software",
  year: "2026",
  date: "2026, Mac and Windows",
  credits: ["Based on romeovs/nts-desktop", "Not made or endorsed by NTS"],
  weight: 0.55,
  summary:
    "An unofficial desktop player for NTS Radio, for Mac and Windows.",
  role: "Software development",
  categories: ["Tool"],
  tags: ["TypeScript", "Electron"],
  links: [
    { href: "https://github.com/nicholaspjm/nts-desktop/releases/latest", label: "download" },
    { href: "https://github.com/nicholaspjm/nts-desktop", label: "github" },
  ],
  images: [
    { src: "/images/projects/nts-desktop/01.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "An unofficial desktop player for NTS Radio, for Mac and Windows. It plays both live channels, the Infinite Mixtapes and past shows. Free and open source.",
      ],
    },
  ],
};
