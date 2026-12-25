import type { Project } from "@/types/content";

// Media auto-associates from content/installation & performance/nabii-asia-tour/.
export const project: Project = {
  slug: "nabii-asia-tour",
  soon: true,
  title: "Nabii Asia Tour",
  section: "installation",
  year: "2026",
  date: "September 2026 onwards, Naarm / Melbourne and Asia",
  credits: ["Client: Nabii"],
  weight: 0.7,
  summary:
    "Tour visuals for Nabii: a timecoded, 14-song show, from Naarm / Melbourne to Tokyo.",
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
        "Tour visuals for Nabii: a timecoded, 14-song show that opened in Naarm / Melbourne on 10 September 2026 and travelled through Asia, including Tokyo.",
      ],
    },
  ],
};
