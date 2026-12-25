/**
 * The picture desk: pick each project's front page picture, and the size,
 * order and visibility of what is on its page. Local only.
 *
 *   npm run pictures      then open http://localhost:3012
 *
 * Everything saves as it is changed, into src/content/previews.ts and
 * src/content/editable-text.json. Nothing is live until "Put it live", which
 * commits only those pictures and pushes them to main.
 */
import http from "node:http";
import { createReadStream, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { execFile, execFileSync } from "node:child_process";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const me = fileURLToPath(import.meta.url), PORT = Number(process.env.PORT ?? 3012);
const TEXT = join(root, "src/content/editable-text.json"), PREVIEWS = join(root, "src/content/previews.ts");
const OWN = ["src/content/editable-text.json", "src/content/previews.ts", "src/content/stack.json", "public/images/stack", "public/images/frames"];
const nameOf = (im) => (im.src ?? im.video ?? im.youtube ?? "").split("/").pop();
const exec = promisify(execFile);
const run = async (cmd, ...args) => (await exec(cmd, args, { cwd: root, maxBuffer: 5e7 })).stdout.trim();

/** Run as its own process each time, so it always reads the files as they are now. */
async function collect() {
  await import("./_ts.mjs");
  const [{ getAllMedia }, { works, events, shelvesOf }, { previews }, media, { editableText }] = await Promise.all(
    ["lib/projects", "content/works", "content/previews", "content/project-images", "content/editable-text"].map((f) => import(`../src/${f}.ts`)));
  const pages = new Map(getAllMedia().map((p) => [p.slug, p])), all = [...works, ...events], out = [], used = new Set();
  const add = (p, work, group) => {
    used.add(p.slug);
    const hidden = new Set((editableText[`hide.${p.slug}`] ?? "").split(",")), saved = (editableText[`gallery.${p.slug}`] ?? "").split(",").filter(Boolean).map((s) => s.split(":"));
    const items = new Map((p.images ?? []).map((im) => {
      const d = (im.src && media.imageDims[im.src]) || (im.video && media.videoDims[im.video]);
      return [nameOf(im), { key: nameOf(im), src: im.src, thumb: im.src?.replace("/projects/", "/thumbs/"), video: im.video, poster: im.video && media.videoPosters[im.video], youtube: im.youtube, r: d ? d[0] / d[1] : 16 / 9, hidden: hidden.has(nameOf(im)) }];
    }));
    const order = [...new Set([...saved.map(([k]) => k).filter((k) => items.has(k)), ...items.keys()])], sizes = Object.fromEntries(saved);
    const list = order.map((k) => ({ ...items.get(k), size: sizes[k] ?? "M", set: k in sizes }));
    // a wide first picture has a row to itself until its size is picked
    const first = list.find((i) => !i.hidden);
    if (first && !first.set && first.r > 1.2) first.size = "L";
    out.push({ slug: p.slug, title: p.title, group, items: list, base: [...items.keys()], preview: work && { id: work.id, name: work.name, still: work.still ?? null, clip: work.clip ?? null, start: work.start ?? 0, wide: work.wide ?? null, yt: work.yt ?? null, whole: Boolean(work.whole), picked: work.id in previews } });
  };
  for (const shelf of shelvesOf) for (const id of shelf.works) {
    const w = all.find((x) => x.id === id);
    if (w.slug && pages.has(w.slug) && !used.has(w.slug)) add(pages.get(w.slug), w, shelf.title);
  }
  for (const p of pages.values()) if (!used.has(p.slug) && p.images?.length) add(p, all.find((w) => w.slug === p.slug), "Not on the front page");
  return out;
}

const put = (file, text) => { writeFileSync(`${file}.part`, text); renameSync(`${file}.part`, file); };
const data = async () => JSON.parse(await run(process.execPath, "--no-warnings", me, "--data"));
const projectOf = async (slug) => { const p = (await data()).find((x) => x.slug === slug); if (!p) throw new Error("No such project"); return p; };

async function saveGallery({ slug, items }) {
  const p = await projectOf(slug), known = new Set(p.base);
  if (!Array.isArray(items) || items.length !== known.size || new Set(items.map((i) => i.key)).size !== known.size || items.some((i) => !known.has(i.key) || !["S", "M", "L"].includes(i.size))) throw new Error("The pictures have changed on disk. Reload this page.");
  const text = JSON.parse(readFileSync(TEXT, "utf8")), hide = items.filter((i) => i.hidden).map((i) => i.key).join(",");
  text[`gallery.${slug}`] = items.map((i) => `${i.key}:${i.size}`).join(",");
  if (hide) text[`hide.${slug}`] = hide; else delete text[`hide.${slug}`];
  put(TEXT, JSON.stringify(text, null, 2) + "\n");
}

/** The moment picked, or if the clip is black there, the first after it (within 5 seconds) that is not. */
function lit(video, at) {
  for (let n = 0; n <= 50; n++) {
    const t = Math.round(at * 10 + n) / 10;
    const grey = execFileSync("ffmpeg", ["-v", "error", "-ss", String(t), "-i", join(root, video), "-frames:v", "1", "-vf", "scale=32:18,format=gray", "-f", "rawvideo", "-"]);
    if (grey.length && grey.reduce((a, b) => a + b, 0) / grey.length > 6) return t;
  }
  return at;
}

/** `picture` is one of the project's own files, `clip` what plays over it. */
async function savePreview({ slug, picture, at, clip, reset }) {
  const p = await projectOf(slug), w = p.preview;
  if (!w) throw new Error("This project is not on the front page");
  const before = readFileSync(PREVIEWS, "utf8"), mark = "export const previews: Record<string, Preview> = ", start = before.indexOf(mark) + mark.length;
  const all = JSON.parse(before.slice(start).trim().replace(/;$/, "")), item = (key) => { const i = p.items.find((x) => x.key === key); if (!i) throw new Error("No such picture"); return i; };
  if (reset) delete all[w.id];
  else {
    const now = { still: w.clip && w.still === `frames/${w.id}.jpg` ? undefined : w.still ?? undefined, wide: w.wide ?? undefined, clip: w.clip ?? undefined, start: w.start || undefined, yt: w.yt ?? undefined };
    if (picture) {
      const i = item(picture);
      delete now.wide;
      if (i.src) { now.still = i.src.replace("/images/", ""); if (now.clip && w.still === `frames/${w.id}.jpg`) { delete now.clip; delete now.start; } }
      else if (i.video) { delete now.still; delete now.yt; now.clip = i.video.replace("/videos/projects/", ""); now.start = lit(`public${i.video}`, Math.max(0, Math.round(Number(at || 0) * 10) / 10)) || undefined; }
      else throw new Error("A YouTube video cannot be the picture");
    }
    if (clip !== undefined) {
      if (clip) { delete now.yt; now.clip = item(clip).video.replace("/videos/projects/", ""); delete now.start; }
      else { if (!now.still) throw new Error("The picture is a frame of this clip. Pick a photo first."); delete now.clip; delete now.start; delete now.yt; }
    }
    all[w.id] = now;
  }
  put(PREVIEWS, before.slice(0, start) + JSON.stringify(all, null, 2) + ";\n");
  try {
    await run(process.execPath, "--no-warnings", "scripts/make-frames.mjs", w.id);
    await run(process.execPath, "--no-warnings", "scripts/make-stack.mjs", w.id);
  } catch (e) { put(PREVIEWS, before); throw e; }
}
const changed = async () => (await run("git", "status", "--porcelain", "--", ...OWN)).split("\n").filter(Boolean).length;
async function publish() {
  if (!(await changed())) return "Nothing to put live";
  if (await run("git", "diff", "--cached", "--name-only")) throw new Error("Other work is part way through being committed here. Try again once it is finished.");
  await run("git", "fetch", "-q", "origin", "main");
  if ((await run("git", "rev-parse", "HEAD")) !== (await run("git", "rev-parse", "origin/main"))) throw new Error("This copy and the live site have different work in them, so nothing was sent. Your changes are saved.");
  await run("git", "add", "--", ...OWN);
  await run("git", "commit", "-q", "-m", "Pictures: previews, sizes and order");
  await run("git", "push", "-q", "origin", "HEAD:main");
  return "Sent. It is on nicholaspjm.com in about five minutes.";
}

const TYPES = { ".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif", ".mp4": "video/mp4", ".webm": "video/webm" };
function file(req, res, path) {
  let size; try { const s = statSync(path); if (!s.isFile()) throw 0; size = s.size; } catch { res.writeHead(404).end(); return; }
  const head = { "Content-Type": TYPES[extname(path).toLowerCase()] ?? "application/octet-stream", "Accept-Ranges": "bytes", "Cache-Control": "no-cache" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  let from = 0, to = size - 1;
  if (m && (m[1] || m[2])) { from = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2])); if (m[1] && m[2]) to = Math.min(to, Number(m[2])); if (from > to) { res.writeHead(416, { "Content-Range": `bytes */${size}` }).end(); return; } head["Content-Range"] = `bytes ${from}-${to}/${size}`; }
  res.writeHead(head["Content-Range"] ? 206 : 200, { ...head, "Content-Length": to - from + 1 });
  if (req.method === "HEAD") res.end(); else createReadStream(path, { start: from, end: to }).on("error", () => res.destroy()).pipe(res);
}

if (process.argv.includes("--data")) console.log(JSON.stringify(await collect()));
else {
  const actions = { "/gallery": saveGallery, "/preview": savePreview, "/publish": publish }, hosts = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
  let line = Promise.resolve(); // one save at a time
  http.createServer(async (req, res) => {
    const json = (code, body) => res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(body));
    // only this page, on this computer
    if (!hosts.includes(req.headers.host) || (req.headers.origin && !hosts.includes(req.headers.origin.replace(/^http:\/\//, "")))) return json(403, { error: "Not from here" });
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    try {
      if (req.method === "POST" && actions[path]) {
        let body = ""; for await (const c of req) body += c;
        const job = line.then(() => actions[path](JSON.parse(body || "{}"))); line = job.catch(() => {});
        const said = await job;
        return json(200, { said, changed: await changed(), projects: path === "/publish" ? undefined : await data() });
      }
      if (path === "/") return file(req, res, join(root, "scripts/pictures.html"));
      if (path === "/data") return json(200, { changed: await changed(), projects: await data() });
      const at = resolve(root, "public", `.${path}`);
      if (/^\/(images|videos)\//.test(path) && at.startsWith(join(root, "public") + "/")) return file(req, res, at);
      json(404, { error: "Not found" });
    } catch (e) { console.error(e); json(500, { error: String(e.stderr || e.message || e).trim().split("\n").pop() }); }
  }).listen(PORT, "127.0.0.1", () => console.log(`Picture desk: http://localhost:${PORT}`));
}
