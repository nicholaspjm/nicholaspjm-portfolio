/**
 * The picture of every work that has a clip on the front page: the exact frame
 * the clip starts from (`clip` and `start` in src/content/works.ts), so the
 * picture does not change when the clip begins. Run it after editing either.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";

const out = "public/images/frames";
mkdirSync(out, { recursive: true });
for (const [line, id] of readFileSync("src/content/works.ts", "utf8").matchAll(/^  \{ id: "(\w+)",.*$/gm)) {
  const clip = line.match(/clip: "([^"]+)"/)?.[1];
  if (!clip) continue;
  const start = line.match(/start: ([\d.]+)/)?.[1] ?? "0";
  execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", start, "-i", `public/videos/projects/${clip}`, "-frames:v", "1", "-q:v", "3", `${out}/${id}.jpg`]);
  console.log(`${id} at ${start}s`);
}
