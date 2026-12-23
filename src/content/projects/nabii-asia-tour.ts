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
    "Tour visuals for Nabii: a timecoded, 14-song show, from Naarm / Melbourne to Tokyo.",
  role: "Visual design",
  categories: ["Tour", "Visuals"],
  tags: ["TouchDesigner"],
  images: [
    { video: "/videos/projects/nabii-asia-tour/naarm-show.mp4", caption: "Naarm / Melbourne, September 2026" },
    { src: "/images/projects/nabii-asia-tour/01.jpg", caption: "The visuals desk, Naarm / Melbourne" },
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
