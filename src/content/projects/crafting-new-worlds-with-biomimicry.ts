import type { Project } from "@/types/content";

// Clips auto-associate from public/videos/projects/crafting-new-worlds-with-biomimicry/.
export const project: Project = {
  slug: "crafting-new-worlds-with-biomimicry",
  soon: true,
  title: "Crafting New Worlds with Biomimicry",
  section: "sketch",
  year: "2026",
  date: "October 2026, Foshan, Guangdong",
  credits: ["Talk at THE3.EDU Meetup, Foshan", "Live simulations: slime mould, reaction-diffusion, Lenia, diffusion-limited aggregation"],
  weight: 0.6,
  summary:
    "A talk on biological systems and biomimicry in TouchDesigner, given at the THE3.EDU meetup in Foshan, China, with every simulation run in real time.",
  role: "Talk, real-time simulations",
  categories: ["Talk", "Real-time"],
  tags: ["TouchDesigner", "GLSL"],
  images: [
    { video: "/videos/projects/crafting-new-worlds-with-biomimicry/lenia-sound.mp4", caption: "Lenia" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/01.jpg", caption: "Lenia" },
    { video: "/videos/projects/crafting-new-worlds-with-biomimicry/slime-mould.mp4", caption: "Slime mould" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/02.jpg", caption: "Lenia" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/03.jpg", caption: "Lenia" },
    { video: "/videos/projects/crafting-new-worlds-with-biomimicry/lenia-growth.mp4", caption: "Lenia" },
    { video: "/videos/projects/crafting-new-worlds-with-biomimicry/lenia-arms.mp4", caption: "Lenia" },
    { video: "/videos/projects/crafting-new-worlds-with-biomimicry/reaction-diffusion.mp4", caption: "Reaction-diffusion" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/04.jpg", caption: "Lenia" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/05.jpg", caption: "Lenia" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/06.jpg", caption: "Lenia" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/07.jpg", caption: "Lenia" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/08.jpg", caption: "Lenia" },
    { src: "/images/projects/crafting-new-worlds-with-biomimicry/09.jpg", caption: "Lenia" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "A talk on biological systems and biomimicry in TouchDesigner, given at the THE3.EDU meetup in Foshan, China, with every simulation run in real time.",
        "The whole talk is one TouchDesigner network. The slides are nodes wired left to right, the simulations hang off the slides that use them, and the camera travels along the wires between them.",
      ],
    },
  ],
};
