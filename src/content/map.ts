/**
 * The map page: every work, what kind of work it is and how it is made. Which
 * are joined comes from works.ts, so the map and the front page always agree;
 * what is here is the wording. Venues, press and awards say nothing on a map
 * without their story, so they are on the front page, the CV and each
 * project's own page.
 *
 * After changing this file or works.ts run `npm run make-map`: it works out
 * where the pictures sit and how the slime mould grows (map.json).
 */
import { words, works } from "./works";

export type NodeType = "w" | "d" | "k";
export interface MapNode { id: string; type: NodeType; label: string; /** the same word on the front page */ word?: string }

/** Every work, named so that it makes sense on its own. */
const labels: Record<string, string> = {
  a7x: "avenged sevenfold world tour", xx: "the xx festival tour", murph: "its murph weightless tour", ravyn: "ravyn lenae", nu: "nū, opening for saul williams",
  a326: "a3 festival 2026", a3: "a3 festival 2025", nabii: "nabii asia tour", threadtour: "thread asia tour", meredith: "nū at meredith", ryozenji: "ryozenji temple, japan", topia: "topia festival", syserror: "sys_error", gum: "biomimicry talk", ftc26: "for the cause 2026", ftc25: "for the cause 2025", thread: "thread & congee club", handclap: "hand clap album launch",
  live: "live av performances", cat: "cat among animals", pitchffg: "far from god, close to heaven", pitch26: "pitch music & arts 2026",
  nin: "nine inch nails music video", odetari: "odetari music video", smoke: "smokedope2016 music video", nike: "nike air liquid max", cheahdx: "cheahdx / purespace",
  chadstone: "through the looking glass", hybrid: "hybrid 1.0", mach1: "mach1 festival", forgotten: "forgotten, once remembered", atmos: "atmos, norla dome",
  organica: "abstracted organica", autumn: "autumn contemplations", woven: "woven touch",
  cuecue: "cuecue", dream: "dream deposit", patchplot: "patchplot", gobo: "gobo", touchco: "touch collective",
};

/** Words of the front page, and what they are called here. */
const kinds: Record<string, string> = {
  "tour-and-festival-visuals": "tour and festival visuals", "live-audiovisual-performance": "live performance", "stage-lighting-design": "stage lighting", "music-videos-and-vfx": "music videos and vfx", "commercial-and-brand-work": "commercial and brand work", "album-artwork": "album artwork",
  installations: "installations", "interactive-art": "interactive art", "generative-art": "generative art", "app-development": "app development", "web-development": "web development", "software-for-artists": "software for artists", "workshops-and-talks": "workshops and talks",
};
const methods: Record<string, string> = {
  touchdesigner: "touchdesigner", "glsl-shaders": "glsl", "3d-scans-and-splats": "3d scans and splats", "audio-reactive-visuals": "audio-reactive", "live-coding": "live coding", biomimicry: "biomimicry",
};
/** Joins between the words themselves. */
const between = [["glsl-shaders", "touchdesigner"], ["audio-reactive-visuals", "touchdesigner"], ["biomimicry", "generative-art"], ["biomimicry", "touchdesigner"], ["live-coding", "live-audiovisual-performance"], ["live-coding", "software-for-artists"], ["app-development", "web-development"], ["3d-scans-and-splats", "music-videos-and-vfx"]] as [string, string][];

const wordNodes = (list: Record<string, string>, type: NodeType): MapNode[] => Object.entries(list).map(([id, label]) => ({ id, type, label, word: id }));
export const mapNodes: MapNode[] = [...wordNodes(kinds, "d"), ...wordNodes(methods, "k"), ...works.map((w) => ({ id: w.id, type: "w" as const, label: labels[w.id] }))];
export const mapJoins: [string, string][] = [...words.filter((w) => kinds[w.id] || methods[w.id]).flatMap((w) => w.works.map((id) => [id, w.id] as [string, string])), ...between];

/** The size of a picture on the map, and how its name breaks underneath. */
export const PIC = { w: 104, h: 66 };
export function lines(label: string): string[] {
  const out: string[] = [];
  for (const word of label.split(" ")) { const last = out[out.length - 1]; if (last && (last + " " + word).length <= 17) out[out.length - 1] = `${last} ${word}`; else out.push(word); }
  return out;
}

const known = new Set(mapNodes.map((n) => n.id));
for (const n of mapNodes) if (!n.label) throw new Error(`map.ts: "${n.id}" needs a label`);
for (const n of mapNodes) if (n.word && !words.some((w) => w.id === n.word)) throw new Error(`map.ts: no word "${n.word}" on the front page`);
for (const n of mapNodes) if (!mapJoins.some((j) => j.includes(n.id))) throw new Error(`map.ts: "${n.id}" is joined to nothing`);
for (const j of mapJoins) for (const id of j) if (!known.has(id)) throw new Error(`map.ts: no "${id}"`);
