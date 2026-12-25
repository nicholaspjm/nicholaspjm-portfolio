import type { Project } from "@/types/content";

export const project: Project = {
  slug: "touch-collective",
  title: "Touch Collective, TouchDesigner Community",
  section: "sketch",
  year: "2026",
  date: "Since 2024, Naarm / Melbourne and online",
  credits: ["Melbourne Fringe workshop taught with Minnie Park"],
  weight: 0.6,
  summary:
    "A TouchDesigner community in Naarm / Melbourne and online: workshops, artist talks and meetups.",
  role: "Co-founder",
  categories: ["Workshop", "Teaching"],
  tags: ["TouchDesigner"],
  links: [
    { href: "/work/touch-collective-altar/", label: "Touch Collective × Altar, 19 February 2026" },
    { href: "https://www.instagram.com/touchcollectivemelb/", label: "Instagram, @touchcollectivemelb" },
    { href: "https://touchcollective.carrd.co/", label: "touchcollective.carrd.co" },
    { href: "https://melbourne.sciencegallery.com/news/artists-machines-and-the-space-between", label: "Science Gallery Melbourne, on the Fringe workshop" },
    { href: "https://derivative.ca/workshop/touchcollective-workshop-1-learn-build-your-first-audio-reactive-visual/72058", label: "The first workshop, on derivative.ca" },
  ],
  images: [
    { src: "/images/projects/touch-collective/01.jpg" },
    { video: "/videos/projects/touch-collective/altar-talk.mp4" },
    { video: "/videos/projects/touch-collective/altar-workshop.mp4" },
    { src: "/images/projects/touch-collective/03.jpg" },
    { src: "/images/projects/touch-collective/07.jpg" },
    { src: "/images/projects/touch-collective/05.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "A TouchDesigner community in Naarm / Melbourne and online: workshops, artist talks and meetups. We started it in 2024 to make these tools and spaces easier to reach, without the cost of a university course.",
        "It is also a way for people who work in the field to meet in person, when so much of the work happens online.",
      ],
    },
    {
      kind: "text",
      heading: "Talks and meetups",
      paragraphs: ["Meetup, Naarm / Melbourne, 16 April 2026", "Touch Collective × Altar, talks and workshop, Naarm / Melbourne, 19 February 2026", "Jam, Six12, Naarm / Melbourne, 30 July 2025"],
    },
    {
      kind: "text",
      heading: "Workshops",
      paragraphs: [
        "With Platform Presents, The Mission to Seafarers, 2 October 2026",
        "Online, February and March 2026",
        "No Vacancy Gallery, 15 November 2025",
        "Melbourne Fringe Festival, Science Gallery Melbourne, 3 October 2025",
        "Online, 29 June 2025",
        "City Library, Naarm / Melbourne, 8 June 2025",
      ],
    },
  ],
};
