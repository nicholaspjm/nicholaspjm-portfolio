import type { Project } from "@/types/content";

export const project: Project = {
  slug: "touch-collective",
  soon: true,
  title: "Touch Collective",
  section: "sketch",
  year: "2026",
  date: "Since 2024, Naarm / Melbourne and online",
  credits: ["Melbourne Fringe workshop taught with Minnie Park"],
  weight: 0.6,
  summary: "TouchDesigner workshops, artist talks and live visual events, in Naarm / Melbourne and online.",
  role: "Co-founder, teaching",
  categories: ["Workshop", "Teaching"],
  tags: ["TouchDesigner"],
  links: [
    { href: "https://melbourne.sciencegallery.com/news/artists-machines-and-the-space-between", label: "Science Gallery Melbourne, on the Fringe workshop" },
    { href: "https://derivative.ca/workshop/touchcollective-workshop-1-learn-build-your-first-audio-reactive-visual/72058", label: "The first workshop, on derivative.ca" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Touch Collective runs TouchDesigner workshops, artist talks and live visual events in Naarm / Melbourne and online. The first workshop taught beginners to build an audio-reactive visual.",
      ],
    },
    {
      kind: "text",
      heading: "Workshops",
      paragraphs: [
        "Online, February and March 2026",
        "No Vacancy Gallery, 15 November 2025",
        "Melbourne Fringe Festival, Science Gallery Melbourne, 3 October 2025",
        "Online, 29 June 2025",
        "City Library, Naarm / Melbourne, 8 June 2025",
      ],
    },
  ],
};
