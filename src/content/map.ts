/**
 * The maps: every work, what kind of work it is and how it is made. The kinds
 * and techniques are the front page's own, word for word, and so is which
 * works they are joined to; what is here is the short name of each work.
 * Venues, press and awards say nothing on a map without their story, so they
 * are on the front page, the CV and each project's own page.
 *
 * After changing this file or works.ts run `npm run make-map`: it works out
 * where the names sit and how the slime mould grows between them (map.json).
 */
import { groups, shelvesOf, works } from "./works";

/** a work, a kind of work, a technique */
export type NodeType = "w" | "d" | "k";
export interface MapNode { id: string; type: NodeType; label: string; /** where there is little room: on the ring */ short?: string; /** the same word on the front page */ word?: string; /** neighbours on the ring share one */ part: number }

/** Every work, named so that it makes sense on its own. */
const labels: Record<string, string> = {
  a7x: "avenged sevenfold world tour", xx: "the xx festival tour", murph: "its murph weightless tour", ravyn: "ravyn lenae", nu: "nū, opening for saul williams",
  a326: "a3 festival 2026", a3: "a3 festival 2025", nabii: "nabii asia tour", threadtour: "thread asia tour", meredith: "nū at meredith", ryozenji: "ryozenji temple, japan", topia: "topia festival", syserror: "sys_error", gum: "biomimicry talk", ftc26: "for the cause 2026", ftc25: "for the cause 2025", thread: "thread & congee club", handclap: "hand clap album launch",
  live: "live av performances", cat: "cat among animals", pitchffg: "far from god, close to heaven", pitch26: "pitch music & arts 2026",
  nin: "nine inch nails music video", odetari: "odetari music video", smoke: "smokedope2016 music video", nike: "nike air liquid max", cheahdx: "cheahdx / purespace",
  chadstone: "through the looking glass", hybrid: "hybrid 1.0", mach1: "mach1 festival", forgotten: "forgotten, once remembered", atmos: "atmos, norla dome",
  organica: "abstracted organica", autumn: "autumn contemplations", woven: "woven touch",
  cuecue: "cuecue", dream: "dream deposit", patchplot: "patchplot", gobo: "gobo", nts: "nts desktop", touchco: "touch collective",
};

/** The ring has room for the name alone. */
const short: Record<string, string> = {
  "festival-stage-visuals": "festival visuals", "stage-lighting-design": "stage lighting", "music-videos-and-vfx": "music videos", "commercial-and-brand-work": "brand work", "live-audiovisual-performance": "live performance", "3d-scans-and-splats": "3d scans", "audio-reactive-visuals": "audio-reactive",
  a7x: "avenged sevenfold", xx: "the xx", murph: "its murph", nu: "nū, saul williams", nabii: "nabii", threadtour: "thread, asia", ryozenji: "ryozenji temple", handclap: "hand clap", pitchffg: "far from god", pitch26: "pitch 2026", nin: "nine inch nails", odetari: "odetari", smoke: "smokedope2016", nike: "nike", cheahdx: "cheahdx", chadstone: "the looking glass", forgotten: "forgotten", atmos: "atmos",
};

/** Joins between the words themselves. */
const between = [["glsl-shaders", "touchdesigner"], ["audio-reactive-visuals", "touchdesigner"], ["biomimicry", "generative-art"], ["biomimicry", "touchdesigner"], ["live-coding", "live-audiovisual-performance"], ["live-coding", "software-for-artists"], ["app-development", "web-development"], ["3d-scans-and-splats", "music-videos-and-vfx"]] as [string, string][];
export const HUB = "touchdesigner";

const wordGroups = groups.filter((g) => g.kind !== "place");
export const mapNodes: MapNode[] = [
  ...wordGroups.flatMap((g, part) => g.words.map((w) => ({ id: w.id, type: g.kind === "technique" ? ("k" as const) : ("d" as const), label: w.name.toLowerCase(), short: short[w.id], word: w.id, part }))),
  ...shelvesOf.flatMap((s, part) => s.works.map((id) => ({ id, type: "w" as const, label: labels[id], short: short[id], part: 100 + part }))),
];
export const mapJoins: [string, string][] = [...wordGroups.flatMap((g) => g.words).flatMap((w) => w.works.map((id) => [id, w.id] as [string, string])), ...between];

/** The slime mould keeps to the kinds of work, all of them fed from TouchDesigner. */
export const mouldNodes = mapNodes.filter((n) => n.type !== "k" || n.id === HUB);
const kindIds = mapNodes.filter((n) => n.type === "d").map((n) => n.id);
export const mouldJoins: [string, string][] = [...mapJoins.filter(([a, b]) => kindIds.includes(b) && works.some((w) => w.id === a)), ...kindIds.map((k) => [k, HUB] as [string, string])];

/** The front page of a phone: every kind of work, and the names most people will know, on one screen. */
const front = "a7x xx murph ravyn nin odetari nike cheahdx meredith a326 ryozenji chadstone hybrid organica cuecue patchplot dream touchco".split(" ");
export const homeNodes = mouldNodes.filter((n) => n.type !== "w" || front.includes(n.id)).map((n) => ({ ...n, label: n.short ?? n.label }));
export const homeJoins = mouldJoins.filter((j) => j.every((id) => homeNodes.some((n) => n.id === id)));

const known = new Set(mapNodes.map((n) => n.id));
for (const n of mapNodes) if (!n.label) throw new Error(`map.ts: "${n.id}" needs a label`);
for (const n of mouldNodes) if (!mouldJoins.some((j) => j.includes(n.id))) throw new Error(`map.ts: "${n.id}" is under no kind of work`);
for (const n of homeNodes) if (!homeJoins.some((j) => j.includes(n.id))) throw new Error(`map.ts: "${n.id}" is joined to nothing on a phone`);
for (const j of mapJoins) for (const id of j) if (!known.has(id)) throw new Error(`map.ts: no "${id}"`);
