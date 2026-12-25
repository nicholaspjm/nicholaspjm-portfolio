import type { Project } from "@/types/content";

export const project: Project = {
  slug: "touch-collective-altar",
  title: "Touch Collective × Altar",
  section: "sketch",
  year: "2026",
  date: "19 February 2026, Altar, Naarm / Melbourne",
  credits: ["Presented by Touch Collective and Altar"],
  weight: 0.5,
  summary:
    "A night of TouchDesigner at Altar, Naarm / Melbourne: a workshop, three artist talks and a live lighting demonstration.",
  role: "Organiser",
  categories: ["Workshop", "Talk"],
  tags: ["TouchDesigner", "Unreal Engine"],
  links: [
    { href: "https://events.humanitix.com/touch-collective-x-altar", label: "Event page, Humanitix" },
    { href: "https://derivative.ca/event/touch-collective-meetup-melbourne-australia/73961", label: "Event listing, derivative.ca" },
    { href: "/work/touch-collective/", label: "Touch Collective" },
  ],
  images: [
    { src: "/images/projects/touch-collective-altar/01.jpg" },
    { video: "/videos/projects/touch-collective-altar/demo-desk.mp4", caption: "Lighting demonstration" },
    { video: "/videos/projects/touch-collective-altar/demo-room.mp4", caption: "Lighting demonstration" },
    { video: "/videos/projects/touch-collective-altar/workshop.mp4", caption: "Workshop" },
    { video: "/videos/projects/touch-collective-altar/talk.mp4", caption: "Artist talk" },
    { src: "/images/projects/touch-collective-altar/02.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "A night of TouchDesigner at Altar, Naarm / Melbourne: a workshop, three artist talks and a live lighting demonstration. I organised it for Touch Collective, with Joli from Altar's team.",
        "Altar was a pop-up venue, and the idea was to bring the TouchDesigner community into it. The night opened with our first advanced workshop. The three talks showed three very different ways of using the software. It closed with the venue's whole sound and lighting system driven from a single TouchDesigner patch.",
      ],
    },
    { kind: "text", heading: "Workshop", paragraphs: ["Pixel2Photon, simulated real-time lighting control with TouchDesigner and Unreal Engine, led by niph"] },
    { kind: "text", heading: "Talks", paragraphs: ["Jess Dang", "D.Duan", "Brendan Harwood"] },
    { kind: "text", heading: "Lighting demonstration", paragraphs: ["Joli of InKāla, a TouchDesigner lighting piece made for the room"] },
  ],
};
