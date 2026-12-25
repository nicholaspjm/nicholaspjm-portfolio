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
    "A talk on biomimicry and artificial life in TouchDesigner, given at the THE3.EDU meetup in Foshan, Guangdong, China.",
  role: "Talk, real-time simulations",
  categories: ["Talk", "Real-time"],
  tags: ["TouchDesigner", "GLSL"],
  images: [
    { video: "/videos/projects/crafting-new-worlds-with-biomimicry/lenia-growth.mp4", caption: "Lenia" },
    { video: "/videos/projects/crafting-new-worlds-with-biomimicry/lenia-arms.mp4", caption: "Lenia" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/room-1.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "A talk on biomimicry and artificial life in TouchDesigner, given at the THE3.EDU meetup in Foshan, Guangdong, China.",
        "It looks at how living things solve problems with small local rules, and how those rules can be written as code: systems that grow, systems that move together and systems that make patterns. Slime mould and Lenia are taken apart in detail, from the biology to a working build in TouchDesigner.",
        "The talk itself is one TouchDesigner network, with the simulations running live alongside the slides.",
      ],
    },
  ],
};
