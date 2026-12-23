import type { Project } from "@/types/content";

// Stub built from CV facts. Add media / fuller text when ready, then remove
// `unlisted` to surface it in the installation & performance list as well.
export const project: Project = {
  slug: "hybrid-1-0",
  title: "Hybrid 1.0",
  section: "sketch",
  year: "2025",
  date: "December 2025, Naarm / Melbourne",
  credits: ["Presented in Hybrid 1.0, a Platform Presents group exhibition", "640 LEDs, acrylic, aluminium, steel wire"],
  weight: 0.75,
  writeup:
    "A live audiovisual installation of 640 LEDs in acrylic, aluminium and steel wire, shown in Platform Presents' Hybrid 1.0, Naarm / Melbourne.",
  summary:
    "Live audiovisual installation, presented in the Platform Presents group exhibition, Naarm / Melbourne.",
  role: "Concept, visual design",
  categories: ["Installation", "Exhibition"],
  tags: ["TouchDesigner"],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "Hybrid 1.0 is a live audiovisual installation, presented as part of the Platform Presents group exhibition in Naarm / Melbourne.",
        "Four frosted acrylic panels hang on steel wire from a free-standing aluminium frame. Behind them sit 640 LEDs, driven live from TouchDesigner. The acrylic softens each point of light, so the panels read as slow fields of colour rather than a screen.",
        "Visuals respond to sound in real time, shifting from saturated reds and greens to drifting pale blooms. Up close the individual LEDs show through as fine vertical lines.",
        "Hung at head height in the middle of the room, the frame became part of the crowd. People danced in front of it and turned into silhouettes against the light.",
      ],
    },
  ],
};
