import type { Project } from "@/types/content";

// Clips auto-associate from public/videos/projects/crafting-new-worlds-with-biomimicry/.
export const project: Project = {
  slug: "crafting-new-worlds-with-biomimicry",
  title: "Crafting New Worlds with Biomimicry",
  section: "sketch",
  year: "2026",
  date: "October 2026, Foshan, Guangdong",
  credits: ["Talk at THE3.EDU Meetup, Foshan", "Live simulations: slime mould, reaction-diffusion, Lenia, diffusion-limited aggregation"],
  weight: 0.6,
  summary:
    "A talk on biological systems and biomimicry in TouchDesigner, given at the THE3.EDU meetup in Foshan, China, with every simulation running live.",
  role: "Talk, real-time simulations",
  categories: ["Talk", "Real-time"],
  tags: ["TouchDesigner", "GLSL"],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "A talk on biological systems and biomimicry in TouchDesigner, given at the THE3.EDU meetup in Foshan, China, with every simulation running live.",
        "The whole talk is one TouchDesigner network. The slides are nodes wired left to right, the simulations hang off the slides that use them, and the camera travels along the wires between them. The clips here are recordings of the simulations.",
      ],
    },
  ],
};
