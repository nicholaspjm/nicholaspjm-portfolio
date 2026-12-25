import type { Project } from "@/types/content";

export const project: Project = {
  slug: "gobo",
  title: "gobo",
  section: "software",
  year: "2026",
  date: "2026, in the browser",
  credits: [],
  weight: 0.55,
  summary:
    "Browser-based software for live-coding DMX stage lighting.",
  role: "Software development",
  categories: ["Tool"],
  tags: ["TypeScript", "Strudel", "Art-Net", "sACN"],
  links: [
    { href: "https://gobolive.cc/", label: "open" },
    { href: "https://github.com/nicholaspjm/gobo-dmx-live-code", label: "github" },
  ],
  images: [
    { video: "/videos/projects/gobo/demo.mp4" },
    { src: "/images/projects/gobo/01.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Browser-based software for live-coding DMX stage lighting. Short patterns of code run the lights over USB, Art-Net, sACN or TouchDesigner, with every channel drawn on screen as it plays.",
      ],
    },
  ],
};
