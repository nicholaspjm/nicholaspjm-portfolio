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
    { video: "/videos/projects/nabii-asia-tour/sunset.mp4", caption: "Tour visual" },
    { src: "/images/projects/nabii-asia-tour/02.jpg", caption: "Tour visual" },
    { video: "/videos/projects/nabii-asia-tour/hearts.mp4", caption: "Tour visual" },
    { src: "/images/projects/nabii-asia-tour/03.jpg", caption: "Tour visual" },
    { video: "/videos/projects/nabii-asia-tour/sky.mp4", caption: "Tour visual" },
    { src: "/images/projects/nabii-asia-tour/04.jpg", caption: "Tour visual" },
    { video: "/videos/projects/nabii-asia-tour/notes.mp4", caption: "Tour visual" },
    { src: "/images/projects/nabii-asia-tour/05.jpg", caption: "Tour visual" },
    { video: "/videos/projects/nabii-asia-tour/render.mp4", caption: "Tour visual" },
    { src: "/images/projects/nabii-asia-tour/06.jpg", caption: "Tour visual" },
    { video: "/videos/projects/nabii-asia-tour/garden.mp4", caption: "Tour visual" },
    { src: "/images/projects/nabii-asia-tour/01.jpg", caption: "Tour visual" },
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
