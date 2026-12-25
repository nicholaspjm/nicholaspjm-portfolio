/**
 * The pictures of the front page stack, from the largest file there is of
 * each: three widths, and the whole picture pressed into a strip. A browser
 * squeezes a picture by blurring it both ways; done here, only the height is
 * lost and the strip stays sharp along its length.
 * Run it after adding a work or changing its picture:  npm run stack
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
registerHooks({ resolve: (name, from, next) => next(/^\.\.?\/.*\/?[^.]+$/.test(name) && !/\.\w+$/.test(name) ? name + ".ts" : name, from) });
const { works, events } = await import("../src/content/works.ts");

const out = "public/images/stack";
let n = 0;
const shape = {};
mkdirSync(out, { recursive: true });
for (const w of [...works, ...events]) {
  if (!w.still) continue;
  const big = w.still.replace(/^thumbs\//, "projects/"), src = [w.wide, big, w.still].filter(Boolean).map((p) => `public/images/${p}`).find((p) => existsSync(p));
  for (const [size, q] of [[720, 82], [1440, 82], [2160, 78]]) execFileSync("magick", [src, "-auto-orient", "-resize", `${size}x>`, "-strip", "-quality", String(q), "-define", "webp:method=6", `${out}/${w.id}-${size}.webp`]);
  execFileSync("magick", [src, "-auto-orient", "-filter", "Box", "-resize", "1440x20!", "-strip", "-quality", "90", `${out}/${w.id}-strip.webp`]);
  const [wide, high] = execFileSync("magick", ["identify", "-format", "%w %h", `${out}/${w.id}-720.webp`]).toString().split(" ").map(Number);
  shape[w.id] = Math.round((wide / high) * 100) / 100;
  n++;
}
// how wide each is for its height, for laying them out before they load
writeFileSync("src/content/stack.json", JSON.stringify(shape) + "\n");
console.log(n, "pictures");
