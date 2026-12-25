import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/nabii-asia-tour/.
export const project: Project = {
  slug: "nabii-asia-tour",
  title: "Nabii Asia Tour",
  section: "installation",
  year: "2026",
  date: "September 2026 onwards, Naarm / Melbourne and Asia",
  credits: ["Client: Nabii"],
  weight: 0.7,
  summary:
    "Visual design for Nabii's 2026 EP tour across Australia, China, Korea and Japan.",
  role: "Visual design",
  categories: ["Tour", "Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { video: "/videos/projects/nabii-asia-tour/eclipse.mp4", caption: "Tour visual, “Chase The Feeling”" },
    { video: "/videos/projects/nabii-asia-tour/avatar.mp4", caption: "Tour visual, “Lonely”" },
    { video: "/videos/projects/nabii-asia-tour/beams.mp4", caption: "Tour visual, “Leave It All Behind”" },
    { video: "/videos/projects/nabii-asia-tour/butterflies.mp4", caption: "Tour visual, “Flash”" },
    { video: "/videos/projects/nabii-asia-tour/score.mp4", caption: "Tour visual, “Sublime”" },
    { video: "/videos/projects/nabii-asia-tour/collage.mp4", caption: "Tour visual, “A Million Kisses In Her Eyes”" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Visual design for Nabii's 2026 EP tour across Australia, China, Korea and Japan. I made visuals for all 14 songs, and lighting for several of the shows.",
        "Everything was made from scratch for the EP, with GLSL, TouchDesigner and post-processing on footage from her music videos. It was built as a set of loops and as a fully timecoded show, so it could run without me or be performed live.",
        "I also built a separate live audiovisual set, which I performed on the Asia dates.",
      ],
    },
  ],
};
