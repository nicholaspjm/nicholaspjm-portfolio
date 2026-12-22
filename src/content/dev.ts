/**
 * Developer work: apps, sites and web tools built end to end. Newest first.
 * Screenshots live in public/images/dev/<slug>/.
 */

export interface DevWork {
  slug: string;
  name: string;
  year: string;
  summary: string;
  stack: string;
  links: { href: string; label: string }[];
  images: string[];
}

export const devWork: DevWork[] = [
  {
    slug: "cuecue",
    name: "CueCue",
    year: "2026",
    summary:
      "An iPhone and Android app for playing and organising the music on your DJ USBs. It reads Rekordbox exports (playlists, cues, waveforms), edits playlists on the phone, checks a stick before a gig and finds duplicates, with a home-library server for the Mac.",
    stack: "SwiftUI · Kotlin · Python · FastAPI",
    links: [{ href: "https://cuecuedj.app", label: "cuecuedj.app" }],
    images: [
      "/images/dev/cuecue/edit-01-playlist-dark.jpg",
      "/images/dev/cuecue/analysis-05-done-page.jpg",
      "/images/dev/cuecue/cleanup-07-duplicates-dark.jpg",
    ],
  },
  {
    slug: "dream-deposit",
    name: "Dream Deposit",
    year: "2026",
    summary:
      "The site and projection for nabii's installation. Visitors type a dream and it joins a shared collective: it streams across the site, fills a live dream-jar projection, and prints on a thermal receipt.",
    stack: "Vite · Cloudflare Workers · KV",
    links: [
      { href: "https://nicholaspjm.github.io/dream-deposit-live/", label: "open" },
      { href: "https://nicholaspjm.github.io/dream-deposit-live/jar.html", label: "dream jar" },
    ],
    images: ["/images/dev/dream-deposit/01.jpg", "/images/dev/dream-deposit/02.jpg"],
  },
  {
    slug: "patchplot",
    name: "patchplot",
    year: "2026",
    summary:
      "A lighting plot planner for clubs and small venues: a drafting-style plan view, DMX patch data on every fixture, wire runs, patch-conflict checks, and CSV, SVG and PNG exports. One file, runs in the browser.",
    stack: "JavaScript · SVG",
    links: [
      { href: "https://nicholaspjm.github.io/patchplot/", label: "open" },
      { href: "https://github.com/nicholaspjm/patchplot", label: "github" },
    ],
    images: ["/images/dev/patchplot/01.jpg"],
  },
  {
    slug: "gobo",
    name: "gobo",
    year: "2026",
    summary:
      "Live-code DMX lighting in the browser. Pattern code drives real fixtures over USB DMX, Art-Net, sACN or TouchDesigner, with a 512-channel visualiser beside the editor.",
    stack: "TypeScript · Strudel · Art-Net · sACN",
    links: [
      { href: "https://nicholaspjm.github.io/gobo-dmx-live-code/", label: "open" },
      { href: "https://github.com/nicholaspjm/gobo-dmx-live-code", label: "github" },
    ],
    images: ["/images/dev/gobo/01.jpg"],
  },
  {
    // Browser sibling of the Woven Touch TouchDesigner instrument.
    slug: "loomtype",
    name: "Woven Touch (web)",
    year: "2026",
    summary:
      "Type any text and it is stitched into thread: embroidered letters with carry threads and loose strays, breathing on a live cloth simulation. Exports PNG and SVG.",
    stack: "p5.js · opentype.js · Verlet physics",
    links: [],
    images: ["/images/dev/loomtype/01.jpg"],
  },
  {
    slug: "portfolio",
    name: "this site",
    year: "2026",
    summary:
      "Designed and built from scratch: a static Next.js site with an editable-in-place text layer, a spreadsheet CV generated from one CSV, and hover-to-play video previews.",
    stack: "Next.js · React · TypeScript",
    links: [
      { href: "https://github.com/nicholaspjm/nicholaspjm-portfolio", label: "github" },
    ],
    images: ["/images/dev/portfolio/01.jpg"],
  },
];
