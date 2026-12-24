/**
 * Public tools: released software and TouchDesigner components.
 * Ordered by release date, newest first (repo creation dates where public;
 * tools without a public repo follow, oldest-known last).
 */

export interface Tool {
  name: string;
  summary: string;
  stack: string;
  links: { href: string; label: string }[];
}

export const tools: Tool[] = [
  {
    // gobo-dmx-live-code, August 2026. Formerly lumen-dmx-live-code; the old
    // URL only still works because GitHub redirects a renamed repo.
    name: "gobo",
    summary:
      "Live coding for DMX stage lighting, with Art-Net, sACN and OSC output, a fixture simulator and a 512-channel monitor.",
    stack: "TypeScript · Art-Net · sACN · OSC",
    links: [
      {
        href: "https://gobolive.cc/",
        label: "open",
      },
      {
        href: "https://github.com/nicholaspjm/gobo-dmx-live-code",
        label: "github",
      },
      {
        href: "https://github.com/nicholaspjm/gobo-dmx-live-code/releases/latest",
        label: "download",
      },
    ],
  },
  {
    // nts-desktop, August 2026
    name: "nts desktop",
    summary:
      "Unofficial desktop player for NTS Radio: live channels, Infinite Mixtapes, archive search and automatic reconnection.",
    stack: "TypeScript · React · Electron",
    links: [
      { href: "https://github.com/nicholaspjm/nts-desktop", label: "github" },
      {
        href: "https://github.com/nicholaspjm/nts-desktop/releases/latest",
        label: "download",
      },
    ],
  },
  {
    // weaving-type-touchdesigner, July 2026
    name: "Woven Touch",
    summary:
      "Weaves text, images and 3D geometry into thread in real time, with gravity and click-and-drag interaction.",
    stack: "TouchDesigner · GLSL",
    links: [
      {
        href: "https://github.com/nicholaspjm/weaving-type-touchdesigner",
        label: "github",
      },
    ],
  },
  {
    // blobtracker, January 2026
    name: "blob tracker",
    summary:
      "Blob tracking for webcam or video, with motion smoothing, trails and connecting lines. Python application.",
    stack: "Python · OpenCV",
    links: [
      { href: "https://github.com/nicholaspjm/blobtracker", label: "github" },
    ],
  },
  {
    // web-blob-tracker, January 2026
    name: "web blob tracker",
    summary:
      "Blob tracking in the browser.",
    stack: "JavaScript · Web",
    links: [
      {
        href: "https://nicholaspjm.github.io/web-blob-tracker/",
        label: "open",
      },
      {
        href: "https://github.com/nicholaspjm/web-blob-tracker",
        label: "github",
      },
    ],
  },
  {
    name: "wiki visualiser",
    summary:
      "Real-time visual maps of Wikipedia, from articles, link graphs and live edits. With Steven Croker.",
    stack: "TypeScript · WebGL",
    links: [
      { href: "https://www.patreon.com/stevencokerfan", label: "patreon" },
    ],
  },
  {
    name: "datamosh",
    summary:
      "Real-time datamoshing with performable controls.",
    stack: "TouchDesigner · GLSL",
    links: [
      {
        href: "https://www.patreon.com/PJCreations/posts/free-datamosh-150619699",
        label: "patreon",
      },
    ],
  },
  {
    name: "palette chooser",
    summary:
      "Colour palettes from any image or live feed, by k-means analysis.",
    stack: "TouchDesigner · Python",
    links: [
      {
        href: "https://www.patreon.com/PJCreations/posts/touchdesigner-161131590",
        label: "patreon",
      },
    ],
  },
  {
    name: "TD-Notes-Tools",
    summary:
      "A notebook and a sticky canvas for project notes, linked to nodes in the network.",
    stack: "TouchDesigner · Python",
    links: [
      {
        href: "https://www.patreon.com/PJCreations/posts/free-notes-tool-160785727",
        label: "patreon",
      },
    ],
  },
];
