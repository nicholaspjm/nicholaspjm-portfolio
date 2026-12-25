/**
 * The picture of every work that has a clip on the front page: the exact frame
 * the clip starts from (`clip` and `start` in src/content/works.ts), so the
 * picture does not change when the clip begins. Run it after editing either.
 * Name ids to do only those:  npm run frames -- xx nin
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import "./_ts.mjs";
const { works, events } = await import("../src/content/works.ts");

const out = "public/images/frames", only = process.argv.slice(2);
mkdirSync(out, { recursive: true });
for (const { id, clip, start = 0 } of [...works, ...events]) {
  if (!clip || (only.length && !only.includes(id))) continue;
  execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", String(start), "-i", `public/videos/projects/${clip}`, "-frames:v", "1", "-q:v", "3", `${out}/${id}.jpg`]);
  console.log(`${id} at ${start}s`);
}
