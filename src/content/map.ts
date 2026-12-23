/**
 * The map page: names, and which are joined to which. Works use their id from
 * works.ts and the label below. Everything else is one line of `names`:
 *
 *   type  id  label      type: d practice, k technique or tool,
 *                              v stage or festival, r press or award
 *
 * A work without a label here is left off the map.
 *
 * Kept short on purpose: only names a stranger would know, or that say what
 * they are. Everyone else is credited on each project's own page.
 */
import { words, works } from "./works";

export type NodeType = "w" | "d" | "k" | "v" | "r";
export interface MapNode { id: string; type: NodeType; label: string; /** the same word on the front page */ word?: string }

const labels: Record<string, string> = {
  a7x: "avenged sevenfold world tour", xx: "the xx festival tour", murph: "its murph weightless tour", ravyn: "ravyn lenae", nu: "nū, opening for saul williams",
  a326: "a3 festival", nabii: "nabii asia tour", threadtour: "thread asia tour", meredith: "nū at meredith", ryozenji: "ryozenji temple, japan", topia: "topia festival", syserror: "sys_error", gum: "biomimicry talk", ftc26: "for the cause 2026", ftc25: "for the cause 2025", thread: "thread & congee club", handclap: "hand clap album launch",
  live: "live av performances", cat: "cat among animals", pitchffg: "far from god, close to heaven",
  nin: "nine inch nails music video", odetari: "odetari music video", smoke: "smokedope2016 music video", nike: "nike air liquid max", cheahdx: "cheahdx / purespace",
  chadstone: "through the looking glass", hybrid: "hybrid 1.0", mach1: "mach1 festival", forgotten: "forgotten, once remembered", atmos: "atmos, norla dome",
  organica: "abstracted organica", autumn: "autumn contemplations", woven: "woven touch",
  cuecue: "cuecue", dream: "dream deposit", patchplot: "patchplot", gobo: "gobo", touchco: "touch collective",
};

const names = `
d touring tour visuals
d festival festival visuals
d concert concert visuals
d lighting lighting design
d liveperf live performance
d musicvideo music videos
d vfx visual effects
d album album artwork
d installation installation
d interactive interactive art
d generative generative art
d projection projection mapping
d appdev app development
d webdev web development
d teaching teaching and talks
k touchdesigner touchdesigner
k glsl glsl
k splat gaussian splats
k scan 3d scans
k audio audio-reactive
k livecode live coding
k biomimicry biomimicry
v coachella coachella
v rockinrio rock in rio
v rising rising
r grammy grammy, best rock song
r rollingstone rolling stone australia
r itsnicethat it's nice that
r lyrical lyrical lemonade
`;

const joins = `
a7x>touring a7x>rockinrio
xx>touring xx>festival xx>coachella xx>audio
murph>touring
ravyn>festival
nu>concert nu>rising
meredith>concert meredith>festival
nabii>touring
threadtour>touring
ryozenji>liveperf ryozenji>projection
topia>festival topia>projection
syserror>concert
gum>teaching gum>biomimicry
a326>festival a326>liveperf
ftc26>festival ftc26>lighting ftc26>glsl
ftc25>festival ftc25>lighting ftc25>glsl
thread>concert thread>glsl thread>audio
handclap>concert
live>livecode live>liveperf live>glsl
cat>livecode cat>liveperf
pitchffg>livecode pitchffg>liveperf
nin>grammy nin>rollingstone nin>musicvideo nin>glsl nin>scan
odetari>musicvideo odetari>vfx
smoke>lyrical smoke>musicvideo smoke>vfx smoke>splat smoke>scan
nike>vfx nike>splat nike>scan
cheahdx>album
chadstone>installation chadstone>interactive
hybrid>installation hybrid>audio
mach1>installation mach1>biomimicry
forgotten>interactive forgotten>liveperf
atmos>projection atmos>liveperf
organica>generative organica>biomimicry organica>itsnicethat
autumn>generative autumn>glsl
woven>interactive woven>glsl
cuecue>appdev appdev>webdev
dream>webdev dream>interactive dream>projection
patchplot>webdev patchplot>lighting
gobo>webdev gobo>lighting gobo>livecode
touchco>teaching
${words.find((w) => w.id === "touchdesigner")!.works.filter((id) => labels[id]).map((id) => `${id}>touchdesigner`).join(" ")}
`;

/** Names here that are also words on the front page, so one held there is held here. */
const same: Record<string, string> = {
  touring: "tour-visuals", festival: "festival-stage-visuals", concert: "concert-and-club-visuals", lighting: "lighting-design", liveperf: "audiovisual-performance",
  musicvideo: "music-video-visuals", vfx: "visual-effects-vfx", album: "album-artwork", installation: "installation-design", interactive: "interactive-art", generative: "generative-art",
  projection: "projection-mapping", appdev: "app-development", webdev: "web-development", teaching: "teaching-and-talks", touchdesigner: "touchdesigner", glsl: "glsl-shaders", splat: "gaussian-splatting",
  scan: "3d-scanning", audio: "audio-reactive-visuals", livecode: "live-coding", biomimicry: "biological-simulation",
};

const lines = names.trim().split("\n").map((l) => l.match(/^(\w) (\w+) (.+)$/)!);
export const mapNodes: MapNode[] = [
  ...lines.map((m) => ({ id: m[2], type: m[1] as NodeType, label: m[3], word: same[m[2]] })),
  ...works.filter((w) => labels[w.id]).map((w) => ({ id: w.id, type: "w" as const, label: labels[w.id] })),
];
export const mapJoins = joins.trim().split(/\s+/).map((j) => j.split(">") as [string, string]);

const known = new Set(mapNodes.map((n) => n.id));
for (const n of mapNodes) if (!n.label) throw new Error(`map.ts: "${n.id}" needs a label`);
for (const n of mapNodes) if (!mapJoins.some((j) => j.includes(n.id))) throw new Error(`map.ts: "${n.id}" is joined to nothing`);
for (const j of mapJoins) for (const id of j) if (!known.has(id)) throw new Error(`map.ts: no "${id}"`);
for (const id of Object.values(same)) if (!words.some((w) => w.id === id)) throw new Error(`map.ts: no word "${id}" on the front page`);
