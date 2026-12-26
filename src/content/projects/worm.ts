import type { Project } from "@/types/content";

export const project: Project = {
  slug: "worm",
  title: "Untitled Interactive Artwork: Platform Presents",
  section: "installation",
  year: "2026",
  date: "8 August 2026, enter://altar, Rikota, Sydney",
  credits: ["Presented by Platform Presents", "Event lighting: Nicholas Marriott"],
  weight: 0.7,
  summary:
    "An interactive piece about giving life to a machine, shown at enter://altar by Platform Presents in Sydney.",
  role: "Interactive installation",
  categories: ["Installation", "Interactive"],
  tags: ["TouchDesigner", "Pure Data", "Finger pulse sensor"],
  images: [
    { video: "/videos/projects/worm/orbs.mp4" },
    { src: "/images/projects/worm/altar-11.jpg" },
    { src: "/images/projects/worm/altar-10.jpg" },
    { video: "/videos/projects/worm/red.mp4" },
    { src: "/images/projects/worm/altar-22.jpg" },
    { src: "/images/projects/worm/01.jpg" },
    { src: "/images/projects/worm/02.jpg" },
    { src: "/images/projects/worm/03.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "An interactive piece about giving life to a machine, shown at enter://altar by Platform Presents in Sydney. An artificial creature feeds endlessly on a stream of irrelevant data, and a person's heartbeat is what keeps it alive.",
        "It reflects how easily we give our lives away to machines. The piece is designed around a pulse sensor worn on the finger. This first version was played with a mouse.",
        "I also ran the lighting for the event.",
      ],
    },
  ],
};
