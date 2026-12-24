/**
 * Public tools: released software and TouchDesigner components.
 * Ordered by release date, newest first (repo creation dates where public;
 * tools without a public repo follow, oldest-known last).
 */

export interface Tool {
  name: string;
  summary: string;
  stack: string;
  /** The year it came out. */
  year: string;
  /** What it is for and where it runs, which is what joins one tool to another. */
  uses: string[];
  /** A picture of it under public/images, and its width over its height. */
  picture?: { src: string; shape: number };
  links: { href: string; label: string }[];
}

export const tools: Tool[] = [
  {
    name: "DLSS upscaling",
    year: "2026",
    uses: ["TouchDesigner", "video"],
    summary: "Upscales a picture to 4K inside TouchDesigner with NVIDIA DLSS.",
    stack: "TouchDesigner",
    links: [{ href: "https://www.patreon.com/PJCreations/posts/tox-td-dlss-4k-3-178414167", label: "patreon" }],
  },
  {
    name: "CueCue",
    year: "2026",
    uses: ["music", "apps"],
    picture: { src: "dev/cuecue/01.jpg", shape: 1.5 },
    summary: "Plays and organises the music on DJ USB drives, on iPhone and Android.",
    stack: "iPhone · Android",
    links: [
      { href: "https://cuecuedj.app/", label: "site" },
      { href: "https://apps.apple.com/us/app/cuecue-dj-usb-player-editor/id6842726502", label: "app store" },
    ],
  },
  {
    name: "patchplot",
    year: "2026",
    uses: ["lighting", "browser"],
    picture: { src: "dev/patchplot/01.jpg", shape: 1.6 },
    summary: "Lighting plans for clubs and small venues.",
    stack: "Web",
    links: [{ href: "https://nicholaspjm.github.io/patchplot/", label: "open" }],
  },
  {
    // gobo-dmx-live-code, August 2026. Formerly lumen-dmx-live-code; the old
    // URL only still works because GitHub redirects a renamed repo.
    name: "gobo",
    year: "2026",
    uses: ["lighting", "browser"],
    picture: { src: "dev/gobo/01.jpg", shape: 1.6 },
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
    year: "2026",
    uses: ["music", "apps"],
    summary:
      "Unofficial desktop player for NTS Radio, for Mac and Windows. Plays the live channels, Infinite Mixtapes and archive, follows shows and saves episodes. A fork of romeovs/nts-desktop, not made or endorsed by NTS.",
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
    year: "2026",
    uses: ["TouchDesigner", "GLSL"],
    picture: { src: "frames/woven.jpg", shape: 0.8 },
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
    year: "2026",
    uses: ["tracking", "apps"],
    picture: { src: "tutorials/-9d4BOzNb3c.webp", shape: 1.78 },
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
    year: "2026",
    uses: ["tracking", "browser"],
    picture: { src: "tutorials/6-PqFQmPHR8.webp", shape: 1.78 },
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
    year: "2024",
    uses: ["browser"],
    summary:
      "Real-time visual maps of Wikipedia, from articles, link graphs and live edits. With Steven Croker.",
    stack: "TypeScript · WebGL",
    links: [
      { href: "https://www.patreon.com/stevencokerfan", label: "patreon" },
    ],
  },
  {
    name: "datamosh",
    year: "2026",
    uses: ["TouchDesigner", "GLSL", "video"],
    picture: { src: "tutorials/tVXFea6HQ30.webp", shape: 1.78 },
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
    year: "2026",
    uses: ["TouchDesigner", "video"],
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
    year: "2026",
    uses: ["TouchDesigner"],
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
