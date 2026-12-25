import type { Project } from "@/types/content";

export const project: Project = {
  slug: "cuecue",
  title: "CueCue",
  section: "software",
  year: "2026",
  date: "2026, iPhone and Android",
  credits: [],
  weight: 0.55,
  summary:
    "An iPhone and Android app for playing and organising music on DJ USB drives.",
  role: "App development",
  categories: ["Tool"],
  tags: ["SwiftUI", "Kotlin", "Python"],
  links: [
    { href: "https://cuecuedj.app", label: "cuecuedj.app" },
    { href: "https://apps.apple.com/app/id6842726502", label: "app store" },
  ],
  images: [
    { src: "/images/projects/cuecue/01.jpg" },
    { src: "/images/projects/cuecue/02.jpg" },
    { src: "/images/projects/cuecue/03.jpg" },
    { src: "/images/projects/cuecue/04.jpg" },
    { src: "/images/projects/cuecue/05.jpg" },
    { src: "/images/projects/cuecue/06.jpg" },
  ],
  blocks: [
    {
      kind: "text",
      lead: true,
      paragraphs: [
        "An iPhone and Android app for playing and organising the music on DJ USB drives. It reads the playlists, cues and waveforms on a Rekordbox USB, edits them on the phone, and checks the drive for missing files and duplicates before a gig.",
        "Free on the App Store. The Android version is in testing on Google Play.",
      ],
    },
  ],
};
