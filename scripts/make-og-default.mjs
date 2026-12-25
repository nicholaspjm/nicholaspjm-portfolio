/**
 * Builds public/og-default.png — the 1200x630 card shown when a page has no
 * picture of its own (home, list, cv, about, tools): the front page's name and
 * stack of pictures.
 *
 * Run by hand after the front page changes, and the PNG is COMMITTED:
 *
 *   npm run og-default
 *
 * It is not part of prebuild because it draws text, and the machine that
 * builds the site has none of its fonts.
 */
import sharp from "sharp";
import { existsSync } from "node:fs";
import "./_ts.mjs";
const { shelvesOf, works } = await import("../src/content/works.ts");

const W = 1200, H = 630, OPEN = "xx", X = 520, WIDE = 632, TOP = 48, STRIP = 5, GAP = 7, scale = 2;
const groups = shelvesOf.map((s) => s.works.filter((id) => existsSync(`public/images/stack/${id}-strip.webp`)));
const strips = groups.flat().length - 1, open = H - TOP * 2 - strips * STRIP - (groups.length - 1) * GAP;
if (!works.some((w) => w.id === OPEN && w.still)) throw new Error(`no picture for "${OPEN}"`);

const layers = [];
let y = TOP;
for (const group of groups) {
  for (const id of group) {
    const high = id === OPEN ? open : STRIP, src = `public/images/stack/${id}-${id === OPEN ? "2160" : "strip"}.webp`;
    const input = await sharp(src).resize(WIDE * scale, high * scale, { fit: id === OPEN ? "cover" : "fill" }).png().toBuffer();
    layers.push({ input, left: X * scale, top: y * scale });
    y += high;
  }
  y += GAP;
}

const lines = ["Visual design", "Live performance", "Lighting", "Installations", "Software"];
const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}" font-family="Times New Roman, Times, serif">
  <text x="48" y="92" font-size="54">Nicholas Marriott</text>
  <text x="49" y="130" font-size="29" fill="#666">nicholaspjm</text>
  <g font-size="32" fill="#1d2ad8" text-decoration="underline">${lines.map((l, i) => `<text x="49" y="${H - 58 - (lines.length - 1 - i) * 44}">${l}</text>`).join("")}</g>
</svg>`;
layers.push({ input: Buffer.from(text), left: 0, top: 0 });

const big = await sharp({ create: { width: W * scale, height: H * scale, channels: 3, background: "#fff" } }).composite(layers).png().toBuffer();
const { size } = await sharp(big).resize(W, H).png({ compressionLevel: 9, palette: true, quality: 95 }).toFile("public/og-default.png");
console.log(`og-default.png: ${(size / 1024).toFixed(0)}KB, ${strips + 1} pictures`);
