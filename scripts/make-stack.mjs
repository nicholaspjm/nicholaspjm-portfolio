/**
 * The pictures of the front page stack, cut from the largest file there is of
 * each: two widths, and where in the picture a closed strip looks (the band
 * with the most going on in it, as a fraction of the height).
 * Run it after adding a work or changing its picture:  npm run stack
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
registerHooks({ resolve: (name, from, next) => next(/^\.\.?\/.*\/?[^.]+$/.test(name) && !/\.\w+$/.test(name) ? name + ".ts" : name, from) });
const { works } = await import("../src/content/works.ts");

const out = "public/images/stack", focus = {};
/** Set by hand where the busiest band is large lettering, which reads badly cut in two. */
const chosen = { cat: 0.8, cuecue: 0.2 };
mkdirSync(out, { recursive: true });
for (const w of works) {
  if (!w.still) continue;
  const big = w.still.replace(/^thumbs\//, "projects/"), src = [w.wide, big, w.still].filter(Boolean).map((p) => `public/images/${p}`).find((p) => existsSync(p));
  for (const [size, q] of [[720, 80], [1440, 74]]) execFileSync("magick", [src, "-auto-orient", "-resize", `${size}x>`, "-strip", "-quality", String(q), "-define", "webp:method=6", `${out}/${w.id}-${size}.webp`]);
  // how much changes from one point to the next, row by row
  const W = 96, H = 60, px = execFileSync("magick", [src, "-auto-orient", "-resize", `${W}x${H}!`, "-colorspace", "Gray", "-depth", "8", "gray:-"]);
  const rows = Array.from({ length: H }, (_, y) => { let n = 0, light = 0; for (let x = 1; x < W; x++) { n += Math.abs(px[y * W + x] - px[y * W + x - 1]); light += px[y * W + x]; } return n / W + light / W / 12; });
  let best = 0.5, most = -1;
  for (let y = 6; y < H - 6; y++) { const s = rows[y - 1] + 2 * rows[y] + rows[y + 1]; if (s > most) { most = s; best = y / (H - 1); } }
  focus[w.id] = chosen[w.id] ?? Math.round(best * 100) / 100;
}
writeFileSync("src/content/stack.json", JSON.stringify(focus) + "\n");
console.log(Object.keys(focus).length, "pictures");
