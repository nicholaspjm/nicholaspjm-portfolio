/**
 * Draws the map (practice-map.tsx) in one of three ways, and the ring on the
 * front page (practice-ring.tsx).
 *
 * Slime mould: grown there and then. Thousands of walkers burst out of
 * TouchDesigner, follow each other's trail between the names and settle into
 * veins; then they burst again from another kind of work, for as long as the
 * page is open. A phone has this one, in a tall arrangement of its own.
 *
 * Network: every name in a place worked out ahead of time, beside what it has
 * most to do with, in lots with open space between them. Pointing at one opens pictures beside
 * it; everything else steps aside for them, lines and all, and steps back.
 *
 * Ring: every name the same distance from the next, every join across the
 * middle, and the words with most work under them in bold. There are two for now. On its own it turns
 * slowly from one name to the next; on the front page it follows the pictures
 * beside it (practice-ring.tsx).
 */
import type { MapNode } from "@/content/map";

export const LOOKS = { mould: "organic", network: "diagram", ring: "radial" } as const;
export type Look = keyof typeof LOOKS;
export interface MapLink { still: string | null; note: string; text: string }
/** scripts/make-map.mjs: where the names sit in a W by H space, and the route of every join */
export interface Plan { W: number; H: number; at: Record<string, number[]>; routes: Record<string, string> }
export type Plans = Record<"wide" | "tall" | "net", Plan>;
export interface MapHandle { hold(id: string | null): void; point(id: string | null): void; closer(by: number): void; whole(): void; stop(): void;
  /** The ring: what stays lit while nothing is pointed at. */
  rest(ids: string[]): void;
  /** Slime mould: burst again, from this point. */
  grow?(x: number, y: number): void }
export interface MapInput {
  nodes: MapNode[]; joins: [string, string][]; look: Look; plans?: Plans | null; links?: Record<string, MapLink>;
  /** Part of another page: nothing below it to keep clear, and not in the tab order. */
  inside?: boolean;
  /** The front page of a phone: what is on it is the page's own, so all that is needed is the size of each thing, the one it grows out of, and those it keeps a ragged edge round. */
  alone?: { plan: Plan; sizes: Record<string, [number, number]>; from: string; round: string[] };
  /** The ring: 1 a circle of short names, 2 the wide one with the names in full. Slime mould: what is behind the names, 1 blocks, 2 the mould keeps off them, 3 all solid. */
  shape?: number;
  pick(id: string | null): void; over?(id: string | null): void;
}
interface Box { tx: number; ty: number; rx: number; ry: number }
/** hx, hy is a name's own place; tx, ty where it is asked to be; x, y where it is */
interface N extends MapNode, Box { hx: number; hy: number; x: number; y: number; vx: number; vy: number; near: Set<N>; el: SVGElement }
interface E { s: N; t: N; el: SVGPathElement; bend: number }

const HUB = "touchdesigner", NS = "http://www.w3.org/2000/svg", FACE = "Arial, Helvetica, sans-serif";
/** Kept clear for the controls of the network, and for the panel on the right. */
const FOOT = 40, PANEL = 300;
const f = (v: number) => Math.round(v * 10) / 10;
const wrap = (l: string, most: number) => l.split(" ").reduce<string[]>((o, w) => { const p = o[o.length - 1]; if (p && (p + " " + w).length <= most) o[o.length - 1] = p + " " + w; else o.push(w); return o; }, []);
const clamp = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/* the same picture every time */
const seeded = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function mountMap(svg: SVGSVGElement, canvas: HTMLCanvasElement | null, input: MapInput): MapHandle {
  const { look, joins, links = {}, inside } = input, gE = svg.querySelector("[data-lines]")!, gN = svg.querySelector("[data-names]")!, gP = svg.querySelector("[data-pics]")!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, off = new AbortController(), signal = off.signal, frame = svg.parentElement!;
  const pen = document.createElement("canvas").getContext("2d")!;
  const wide = (t: string, size: number, bold = false) => { pen.font = `${bold ? "bold " : ""}${size}px ${FACE}`; return pen.measureText(t).width; };
  const make = (tag: string, attrs: Record<string, string | number>, to: Element) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, String(attrs[k])); to.append(e); return e; };

  let W = 0, H = 0, K = 1, foot = FOOT, nodes: N[] = [], edges: E[] = [], by: Record<string, N> = {}, over: N | null = null, line: E | null = null, held: string | null = null;
  let unseen = false, raf = 0, slide = 0, timer: ReturnType<typeof setInterval> | undefined, onLight: (() => void) | null = null;

  const node = (m: MapNode): N => { const el = make("g", { class: `n ${m.type}${m.id === HUB ? " hub" : ""}`, "data-id": m.id, ...(inside ? {} : { tabindex: 0, role: "button", "aria-label": m.label }) }, gN) as SVGElement; return { ...m, tx: 0, ty: 0, rx: 0, ry: 0, hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, near: new Set(), el }; };
  function gather(list: MapNode[], pairs: [string, string][]) {
    nodes = list.map(node); by = Object.fromEntries(nodes.map((n) => [n.id, n]));
    edges = pairs.map(([a, b]) => { const s = by[a], t = by[b]; s.near.add(t); t.near.add(s); return { s, t, el: make("path", { class: b === HUB ? "e many" : "e" }, gE) as SVGPathElement, bend: (hash(a + b) & 1 ? 1 : -1) * (0.16 + (hash(b + a) % 100) / 420) }; });
  }

  /* ---------- slime mould ---------- */
  function mould(plan: Plan, phone: boolean) {
    const rnd = seeded(7), s = 2, end = phone ? H : H - 6, gw = (W / s) | 0, gh = (end / s) | 0, S = gw * gh, own = input.alone?.sizes, kx = own ? 1 : (W - (phone ? 0 : 10)) / plan.W, ky = own ? 1 : (end - 6) / plan.H, [small, large] = phone ? [11.5, 14] : [12, 16];
    gather(input.nodes.filter((n) => plan.at[n.id]), Object.keys(plan.routes).map((k) => k.split(">") as [string, string]));
    const back = input.shape ?? 1, points = (d: string) => d.slice(1).split("L").map((p) => p.split(",").map(Number));
    if (own) for (const n of nodes) { [n.x, n.y] = plan.at[n.id]; [n.rx, n.ry] = own[n.id].map((v) => v / 2); }
    else for (const n of nodes) {
      const size = n.type === "w" ? small : large, hw = wide(n.label, size) / 2; n.rx = hw + (back === 2 ? 7 : 6); n.ry = Math.round(size * 0.72) + (back === 2 ? 2 : 1);
      n.x = clamp(plan.at[n.id][0] * kx, hw + 8, W - hw - 8); n.y = Math.max(14, plan.at[n.id][1] * ky);
    }
    // a small window brings names together that the plan kept apart
    for (let go = 0, hits = own ? 0 : 1; hits && go < 200; go++) {
      hits = 0;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const a = nodes[i], b = nodes[j], ox = a.rx + b.rx + (back === 2 ? 10 : 4) - Math.abs(a.x - b.x), oy = a.ry + b.ry + (back === 2 ? 9 : 3) - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue; hits++; if (ox < oy) { const p = ((a.x < b.x ? -1 : 1) * ox) / 2; a.x += p; b.x -= p; } else { const p = ((a.y < b.y ? -1 : 1) * oy) / 2; a.y += p; b.y -= p; } }
      for (const n of nodes) { n.x = clamp(n.x, n.rx + 4, W - n.rx - 4); n.y = clamp(n.y, n.ry + 3, end - n.ry - 6); }
    }
    if (!own) for (const n of nodes) {
      const size = n.type === "w" ? small : large;
      make("rect", { class: "hit", x: f(n.x - n.rx), y: f(n.y - n.ry), width: f(n.rx * 2), height: f(n.ry * 2) }, n.el); make("text", { x: f(n.x), y: f(n.y), "font-size": size }, n.el).textContent = n.label;
    }
    for (const e of edges) e.el.setAttribute("d", "M" + points(plan.routes[`${e.s.id}>${e.t.id}`]).map(([x, y]) => `${f(x * kx)},${f(y * ky)}`).join("L"));

    let T = new Float32Array(S), U = new Float32Array(S); const food = new Float32Array(S), uses = new Float32Array(S), dist = new Float32Array(S), veins: number[] = [];
    // the mould keeps off the names: how far each part is from the nearest, a little ragged where it grows round them
    const clear = new Float32Array(S).fill(99), ring = back === 2 ? 9 : 0;
    for (const n of nodes) { const ring = back === 2 || input.alone?.round.includes(n.id) ? 9 : 0; for (let y = Math.max(0, (n.y - n.ry - 26) / s | 0); y < Math.min(gh, (n.y + n.ry + 26) / s); y++) for (let x = Math.max(0, (n.x - n.rx - 26) / s | 0); x < Math.min(gw, (n.x + n.rx + 26) / s); x++) { const u = x * s + 1, v = y * s + 1, dx = Math.max(0, Math.abs(u - n.x) - n.rx + ring), dy = Math.max(0, Math.abs(v - n.y) - n.ry + ring), g = Math.hypot(dx, dy) - ring + (ring ? 1.9 * Math.sin(u * 0.11 + n.x) + 1.5 * Math.sin(v * 0.23 + u * 0.05 + n.y) : 0), i = y * gw + x; if (g < clear[i]) clear[i] = g; } }
    for (const d of Object.values(plan.routes)) { const p = points(d), mine = new Set<number>(); for (let i = 1; i < p.length; i++) for (let t = 0; t < 1; t += 0.06) mine.add((((p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t) * ky) / s | 0) * gw + (((p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t) * kx) / s | 0)); for (const q of mine) if (q < S) uses[q]++; }
    for (let i = gw; i < S - gw; i++) if (uses[i]) { food[i] = Math.min(1.25, 0.4 + uses[i] * 0.05); veins.push(i); }
    // grown round: a vein along the edge of every name, joined to the ones that lead to it
    if (ring) for (let i = gw; i < S - gw; i++) { if (clear[i] > 3 && clear[i] < 5.4) { food[i] = Math.max(food[i], 0.75); veins.push(i); } else if (clear[i] <= 3) food[i] = 0; }
    // once it has settled, a walker this far from any vein is lost
    const land = new Uint8Array(S); for (const q of veins) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { const i = q + y * gw + x; if (i >= 0 && i < S) land[i] = 1; }
    const M = own ? Math.round(clamp((W * H) / 57, 3500, 8500)) : phone ? 3200 : 9000, px = new Float32Array(M), py = new Float32Array(M), pa = new Float32Array(M), GAP = input.alone ? 90 : 210, STAY = input.alone ? 620 : 150, pace = Math.max(W, end) / 170;
    let first = true, reach = 0, age = 0, far = 0, order: string[] = [];
    // the walkers gather in one place and run outwards; what grew before is eaten ahead of them
    function burst(o: { x: number; y: number }) {
      far = 0; reach = 0; age = 0;
      for (let i = 0; i < S; i++) { const x = (i % gw) * s, y = ((i / gw) | 0) * s; dist[i] = Math.hypot(x - o.x, y - o.y) * (1 + 0.16 * Math.sin(x * 0.02 + y * 0.013) + 0.12 * Math.sin(y * 0.037 - x * 0.017)); if (food[i] && dist[i] > far) far = dist[i]; }
      for (let i = 0; i < M; i++) { if (!first && i % 5 === 0) continue; const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 7; px[i] = o.x / s + Math.cos(a) * r; py[i] = o.y / s + Math.sin(a) * r; pa[i] = a; }
    }
    const fed = (i: number) => dist[i] < reach || (!first && dist[i] > reach + GAP), see = (x: number, y: number) => { x |= 0; y |= 0; return x < 1 || y < 1 || x >= gw - 1 || y >= gh - 1 ? -1 : T[y * gw + x]; };
    function step() {
      age++; reach += pace; const drop = 0.1 + 0.34 * Math.exp(-age / 55), lost = age < 90 ? 0.001 : 0.008;
      for (let i = 0; i < M; i++) {
        let a = pa[i]; const x = px[i], y = py[i], m = see(x + Math.cos(a) * 5, y + Math.sin(a) * 5), l = see(x + Math.cos(a - 0.42) * 5, y + Math.sin(a - 0.42) * 5), r = see(x + Math.cos(a + 0.42) * 5, y + Math.sin(a + 0.42) * 5);
        if (m < l || m < r) a += l > r ? -0.5 : 0.5; const X = x + Math.cos(a), Y = y + Math.sin(a);
        if (X < 2 || Y < 2 || X >= gw - 2 || Y >= gh - 2 || rnd() < lost || (age > 110 && !land[(Y | 0) * gw + (X | 0)])) { const q = veins[(rnd() * veins.length) | 0]; if (fed(q)) { px[i] = (q % gw) + 0.5; py[i] = ((q / gw) | 0) + 0.5; } pa[i] = rnd() * 6.283; continue; }
        px[i] = X; py[i] = Y; pa[i] = a; const q = (Y | 0) * gw + (X | 0); if (T[q] < 4) T[q] += drop;
      }
      for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const i = y * gw + x, on = fed(i); U[i] = (T[i] * 0.7 + (T[i - 1] + T[i + 1] + T[i - gw] + T[i + gw] + T[i - gw - 1] + T[i - gw + 1] + T[i + gw - 1] + T[i + gw + 1]) * 0.0375) * (on || first ? 0.86 : 0.72); if (food[i] && on) U[i] += food[i]; }
      [T, U] = [U, T];
      if (reach > far + 60 && age > far / pace + STAY && !held && !over) { if (!order.length) order = nodes.filter((n) => n.type === "d").map((n) => n.id).sort(() => rnd() - 0.5); first = false; burst(by[order.pop()!]); }
    }
    // drawn small, in one colour, with an even grain for a threshold
    canvas!.width = gw; canvas!.height = gh; canvas!.style.width = gw * s + "px"; canvas!.style.height = gh * s + "px";
    const c = canvas!.getContext("2d")!, img = c.createImageData(gw, gh), d = img.data, grain = new Float32Array(S);
    for (let i = 0; i < S; i++) grain[i] = clear[i] < (ring ? 2.4 : 0.5) ? 99 : 0.62 + 0.85 * (0.06 + 0.94 * ((52.9829189 * ((0.06711056 * (i % gw) + 0.00583715 * ((i / gw) | 0)) % 1)) % 1));
    const ink = () => { const [r, g, b] = getComputedStyle(svg).color.match(/\d+/g)!.map(Number); for (let i = 0; i < S; i++) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; } }, show = () => { for (let i = 0; i < S; i++) d[i * 4 + 3] = T[i] > grain[i] ? 255 : 0; c.putImageData(img, 0, 0); };
    recolour = () => { ink(); show(); };
    burst(by[input.alone?.from ?? HUB]); regrow = (x, y) => { if (calm) return; first = false; burst({ x, y }); };
    if (calm) for (let n = far / pace + 130; n > 0; n--) step();
    else for (const n of nodes) n.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: ((dist[Math.min(gh - 1, (n.y / s) | 0) * gw + ((n.x / s) | 0)] || 0) / pace) * 17 + 120, fill: "backwards" });
    recolour(); if (calm) return;
    let last = 0, odd = 0;
    const tick = (t: number) => { raf = requestAnimationFrame(tick); if (document.hidden || unseen || t - last < 15) return; last = t; if (reach > far + 300 && ++odd % 3) return; step(); show(); };
    raf = requestAnimationFrame(tick);
  }
  let recolour: (() => void) | null = null, regrow: ((x: number, y: number) => void) | null = null;

  /* ---------- network ---------- */
  const clash = (a: Box, b: Box, pad: number) => Math.max(0, a.rx + b.rx + pad - Math.abs(a.tx - b.tx)) * Math.max(0, a.ry + b.ry + pad - Math.abs(a.ty - b.ty));
  const rim = (n: Box, ux: number, uy: number) => Math.min(n.rx / Math.max(1e-3, Math.abs(ux)), n.ry / Math.max(1e-3, Math.abs(uy)));
  let pics: Box[] = [];
  function network(plan: Plan) {
    gather(input.nodes, joins);
    for (const n of nodes) { const hub = n.id === HUB, size = hub ? 17 : 12; n.rx = wide(n.label, size) / 2 + (n.type === "w" ? 4 : hub ? 9 : 6); n.ry = hub ? 14 : n.type === "w" ? 9 : 10; make("rect", { class: "hit", x: f(-n.rx), y: 1 - n.ry, width: f(n.rx * 2), height: n.ry * 2 - 2 }, n.el); make("text", { y: 0.5, "font-size": size }, n.el).textContent = n.label; }
    // each name keeps its share of the way across, whatever the window
    const end = H - foot - 4, across = (v: number, r: number, from: number, to: number) => r + 8 + ((v - r - 6) / (from - 2 * r - 12)) * (to - 2 * r - 16);
    for (const n of nodes) { const [x, y] = plan.at[n.id]; n.hx = across(x, n.rx, plan.W, W); n.hy = across(y, n.ry, plan.H, end); }
    for (let go = 0, hits = 1; hits && go < 200; go++) {
      hits = 0;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const a = nodes[i], b = nodes[j], dx = b.hx - a.hx, dy = b.hy - a.hy, ox = a.rx + b.rx + 12 - Math.abs(dx), oy = a.ry + b.ry + 8 - Math.abs(dy); if (ox <= 0 || oy <= 0) continue; hits++; if (ox < oy) { const d = ((dx < 0 ? -1 : 1) * ox) / 2; a.hx -= d; b.hx += d; } else { const d = ((dy < 0 ? -1 : 1) * oy) / 2; a.hy -= d; b.hy += d; } }
      for (const n of nodes) { n.hx = clamp(n.hx, n.rx + 8, W - n.rx - 8); n.hy = clamp(n.hy, n.ry + 6, end - n.ry); }
    }
    for (const n of nodes) { n.x = n.tx = n.hx; n.y = n.ty = n.hy; }
    place(); onLight = scene; plansOf.clear();
    // while nothing else is going on, so that pointing never waits for it
    const ahead = nodes.slice(), next = () => { const n = ahead.pop(); if (!n) return; if (!plansOf.has(n)) plansOf.set(n, solve(n)); idle = setTimeout(next, 4); }; idle = setTimeout(next, 120);
  }
  /** What is written under a work's picture: what it was and when, then a sentence on it. */
  function saying(c: N, w: number) { const { note, text } = links[c.id], out = [note]; let l = ""; for (const t of text.split(" ")) { if (l && wide(l + " " + t, 12) > w - 4) { out.push(l); l = t; } else l = l ? l + " " + t : t; } return [...out, l]; }
  interface Scene { set: [N, Box][]; to: number[][]; away: Set<N> }
  const plansOf = new Map<N, Scene>(); let idle: ReturnType<typeof setTimeout> | undefined;
  /** pictures open beside the names pointed at, and the rest step aside for them */
  function solve(c: N): Scene {
    const was = nodes.map((n) => [n.tx, n.ty]); for (const n of nodes) { n.tx = n.hx; n.ty = n.hy; }
    const own = c.type === "w", on = new Set<N>([c, ...c.near]), rest = nodes.filter((n) => !on.has(n)), end = H - foot, says = (w: number) => (own ? saying(c, w).length * 15 + 9 : c.near.size < 14 ? 17 : 0);
    const from = (own ? [c] : [...c.near]).filter((n) => links[n.id] && (own || links[n.id].still)), many = from.length, tight = (n: N) => [...on].filter((m) => Math.hypot(m.hx - n.hx, (m.hy - n.hy) * 2) < 200).length;
    from.sort((a, b) => tight(b) - tight(a)); // the ones with least room round them choose first
    const attempt = (w: number) => {
      const under = says(w), h = own && !links[c.id].still ? 0 : Math.round(w / 1.5), set: [N, Box][] = [];
      for (const n of from) {
        const rx = w / 2, ry = (h + under) / 2, down = n.ry + 3 + ry, side = n.rx + 4 + rx, slip = Math.max(0, rx - n.rx), drop = Math.max(0, ry - n.ry); let best: Box | null = null, least = Infinity;
        [[0, down], [0, -down], [slip, down], [-slip, down], [slip, -down], [-slip, -down], [side, 0], [-side, 0], [side, drop], [-side, drop], [side, -drop], [-side, -drop], [slip / 2, down], [-slip / 2, down], [slip / 2, -down], [-slip / 2, -down], [side, drop / 2], [-side, drop / 2], [side, -drop / 2], [-side, -drop / 2]].forEach(([dx, dy], i) => {
          const b = { tx: n.hx + dx, ty: n.hy + dy, rx, ry }; if (b.tx - rx < 8 || b.tx + rx > W - 8 || b.ty - ry < 8 || b.ty + ry > end) return;
          if (set.some(([, p]) => clash(b, p, 6)) || [...on].some((m) => clash(b, m, 2) > (own ? 400 : 1))) return;
          const cost = rest.filter((m) => clash(b, m, 4)).length * 2 + i * 0.4; if (cost < least) { least = cost; best = b; }
        });
        if (best) set.push([n, best]);
      }
      return set;
    };
    // the largest size at which every one finds a place, or else the most that do
    let set: [N, Box][] = [];
    for (const w of own ? [290, 250, 210] : many < 5 ? [190, 158, 132, 112, 96] : many < 9 ? [138, 114, 96, 84] : [108, 90, 76, 66]) { for (let go = 0; go < 4 && set.length < many; go++) { const t = attempt(w), had = new Set(t.map(([n]) => n)); if (t.length > set.length) set = t; from.sort((a, b) => Number(had.has(a)) - Number(had.has(b))); } if (set.length === many) break; }
    const pics = set.map(([, b]) => b);
    const all: Box[] = [...nodes, ...pics], firm = new Set<Box>([...on, ...pics]);
    for (let go = 0; go < 160 && pics.length; go++) {
      let hits = 0;
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dx = b.tx - a.tx, dy = b.ty - a.ty, ox = a.rx + b.rx + 10 - Math.abs(dx), oy = a.ry + b.ry + 6 - Math.abs(dy), fa = firm.has(a), fb = firm.has(b); if (ox <= 0 || oy <= 0 || (fa && fb)) continue; if (Math.min(ox, oy) > 0.6) hits++; const wa = fa ? 0 : fb ? 1 : 0.5; if (oy <= ox) { const p = (dy < 0 ? -1 : 1) * oy; a.ty -= p * wa; b.ty += p * (1 - wa); } else { const p = (dx < 0 ? -1 : 1) * ox; a.tx -= p * wa; b.tx += p * (1 - wa); } }
      for (const n of rest) { n.tx = clamp(n.tx, n.rx + 6, W - n.rx - 6); n.ty = clamp(n.ty, n.ry + 6, end - n.ry); } if (!hits) break;
    }
    const away = new Set<N>();
    // no room left for these: they go rather than sit on top of something
    rest.forEach((n, i) => { if ([...firm, ...rest.slice(0, i).filter((m) => !away.has(m))].some((m) => clash(n, m, -3))) away.add(n); });
    const to = nodes.map((n) => [n.tx, n.ty]); nodes.forEach((n, i) => { [n.tx, n.ty] = was[i]; });
    return { set, to, away };
  }
  const cutTo = (t: string, w: number) => { if (wide(t, 11.5) <= w) return t; const year = t.slice(-6); while (t && wide(t + "…" + year, 11.5) > w) t = t.slice(0, -1); return t.length > 3 ? t.trimEnd() + "…" + year : year.slice(2); };
  function scene() {
    gP.replaceChildren(); pics = []; const c = lit();
    if (!c) { for (const n of nodes) { n.tx = n.hx; n.ty = n.hy; n.el.classList.remove("away"); } return move(); }
    const plan = plansOf.get(c) ?? solve(c), own = c.type === "w"; plansOf.set(c, plan);
    nodes.forEach((n, i) => { [n.tx, n.ty] = plan.to[i]; n.el.classList.toggle("away", plan.away.has(n)); }); pics = plan.set.map(([, b]) => b);
    for (const [n, b] of plan.set) {
      const { rx, ry } = b, g = make("g", { class: "pic", "data-id": n.id, transform: `translate(${f(b.tx)},${f(b.ty)})` }, gP), pop = make("g", {}, g) as SVGGElement, still = links[n.id].still, tall = still ? Math.round((rx * 2) / 1.5) : 0;
      make("rect", { x: -rx, y: -ry, width: rx * 2, height: ry * 2 }, pop); if (still) make("image", { href: still, x: -rx, y: -ry, width: rx * 2, height: tall, preserveAspectRatio: "xMidYMid slice" }, pop);
      const lines = own ? saying(n, rx * 2) : ry * 2 > tall ? [cutTo(links[n.id].note, rx * 2)] : [];
      lines.forEach((l, i) => { make("text", { x: -rx, y: -ry + tall + 11 + i * 15, class: i || !own ? "" : "first" }, pop).textContent = l; });
      // it opens out of its name
      if (!calm) pop.animate([{ transform: `translate(${f(n.hx - b.tx)}px,${f(n.hy - b.ty)}px) scale(.12)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 110, easing: "cubic-bezier(.2,.8,.25,1)" });
    }
    move();
  }
  function place(moved?: Set<N>) {
    for (const n of moved ?? nodes) n.el.setAttribute("transform", `translate(${f(n.x)},${f(n.y)})`);
    for (const { s, t, el, bend } of edges) {
      if (moved && !moved.has(s) && !moved.has(t)) continue;
      const dx = t.x - s.x, dy = t.y - s.y, mx = (s.x + t.x) / 2 - dy * bend, my = (s.y + t.y) / 2 + dx * bend, end = (n: N) => { const ux = mx - n.x, uy = my - n.y, m = Math.hypot(ux, uy) || 1, r = Math.min(m, rim(n, ux / m, uy / m) + 2); return `${f(n.x + (ux / m) * r)},${f(n.y + (uy / m) * r)}`; };
      el.setAttribute("d", `M${end(s)}Q${f(mx)},${f(my)} ${end(t)}`);
    }
  }
  const ease = 34; let last = 0;
  function move() {
    if (calm) { for (const n of nodes) { n.x = n.tx; n.y = n.ty; } return place(); }
    if (raf) return; last = performance.now();
    const tick = (t: number) => { const k = 1 - Math.exp(-Math.min(0.05, (t - last) / 1000) * ease); last = t; const moved = new Set<N>(); let more = false; for (const n of nodes) { const dx = n.tx - n.x, dy = n.ty - n.y; if (dx || dy) moved.add(n); if (Math.abs(dx) + Math.abs(dy) > 0.15) { n.x += dx * k; n.y += dy * k; more = true; } else { n.x = n.tx; n.y = n.ty; } } place(moved); raf = more ? requestAnimationFrame(tick) : 0; };
    raf = requestAnimationFrame(tick);
  }

  /* ---------- ring ---------- */
  let tallRing = false;
  function ring() {
    if (tallRing) return phoneRing();
    if (input.shape === 2) return wideRing();
    gather(input.nodes, joins); const size = 12.5, end = H - foot, cx = W / 2, cy = end / 2;
    const name = (n: N) => n.short ?? n.label, strong = (n: N) => n.type !== "w" && [...n.near].filter((m) => m.type === "w").length >= 5;
    const words = nodes.filter((n) => n.type !== "w"), rim = [...words.slice().reverse(), ...nodes.filter((n) => n.type === "w")];
    const r = Math.min(W, end) / 2 - Math.max(...rim.map((n) => wide(name(n), size, strong(n)))) - 12, dir = new Map<N, number[]>();
    // even steps: the words down the left, the works clockwise from the top
    rim.forEach((n, i) => {
      const t = (0.5 - words.length / 2 / rim.length + (i + 0.5) / rim.length) * 6.28319, nx = Math.cos(t), ny = Math.sin(t); n.x = cx + nx * r; n.y = cy + ny * r; dir.set(n, [nx, ny]);
      const deg = (Math.atan2(ny, nx) * 180) / Math.PI, left = Math.abs(deg) > 90, x = n.x + nx * 7, y = n.y + ny * 7, w = wide(name(n), size, strong(n)), turn = `rotate(${f(left ? deg + 180 : deg)} ${f(x)} ${f(y)})`;
      make("rect", { class: "hit", x: f((left ? x - w : x) - 3), y: f(y - 7.5), width: f(w + 6), height: 15, transform: turn }, n.el);
      make("text", { x: f(x), y: f(y), "font-size": size, style: `text-anchor:${left ? "end" : "start"}${strong(n) ? ";font-weight:700" : ""}`, transform: turn }, n.el).textContent = name(n);
    });
    for (const { s, t, el } of edges) { const far = Math.hypot(s.x - t.x, s.y - t.y), c = (n: N) => { const [nx, ny] = dir.get(n)!; return far < 150 ? `${f(n.x - nx * far * 0.5)},${f(n.y - ny * far * 0.5)}` : `${f(n.x + (cx - n.x) * 0.66)},${f(n.y + (cy - n.y) * 0.66)}`; }; el.setAttribute("d", `M${f(s.x)},${f(s.y)}C${c(s)} ${c(t)} ${f(t.x)},${f(t.y)}`); }
    // points along every line that shows, to find the one under the pointer
    runs = edges.filter((e) => e.t.id !== HUB).map((e) => { const p = e.el, l = p.getTotalLength(), n = Math.ceil(l / 7), o: number[] = []; for (let i = 0; i <= n; i++) { const q = p.getPointAtLength((l * i) / n); o.push(q.x, q.y); } return [e, o]; });
    if (inside) rest(resting); else turnRing();
  }
  /** The one before it: every name in full on a wide oval, a gap between one group and the next, TouchDesigner's lines left in. */
  function wideRing() {
    gather(input.nodes, joins); const size = 13, lead = 14, room = Math.max(...nodes.flatMap((n) => wrap(n.label, 17).map((l) => wide(l, size)))) + 16, end = H - foot, cx = W / 2, cy = end / 2 + 2, ry = end / 2 - room, rx = Math.min(W / 2 - room, ry * 1.62);
    const slots: (N | null)[] = []; nodes.forEach((n, i) => { if (i && nodes[i - 1].part !== n.part) { slots.push(null); if (nodes[i - 1].type !== "w" && n.type === "w") slots.push(null); } slots.push(n); }); slots.push(null, null);
    // even steps along the ellipse, words to the left and works to the right
    const R: number[][] = []; let L = 0; for (let i = 0; i <= 3000; i++) { const t = (i / 3000) * 6.28319, x = Math.cos(t) * rx, y = Math.sin(t) * ry; if (i) L += Math.hypot(x - R[i - 1][0], y - R[i - 1][1]); R.push([x, y, L]); }
    const words = slots.indexOf(nodes.find((n) => n.type === "w")!), dir = new Map<N, number[]>();
    slots.forEach((n, i) => {
      if (!n) return; const u = (((0.5 - (words - 1) / 2 / slots.length + (i + 0.5) / slots.length) % 1) + 1) % 1, q = R.find((r) => r[2] >= u * L)!, ax = q[0] / rx / rx, ay = q[1] / ry / ry, m = Math.hypot(ax, ay), nx = ax / m, ny = ay / m;
      n.x = cx + q[0]; n.y = cy + q[1]; dir.set(n, [nx, ny]);
      const deg = (Math.atan2(ny, nx) * 180) / Math.PI, left = Math.abs(deg) > 90, turn = `rotate(${f(left ? deg + 180 : deg)} ${f(n.x + nx * 7)} ${f(n.y + ny * 7)})`, ls = wrap(n.label, 17), w = Math.max(...ls.map((l) => wide(l, size)));
      make("rect", { class: "hit", x: f(n.x + nx * 7 - (left ? w : 0)), y: f(n.y + ny * 7 - ls.length * 7), width: f(w), height: ls.length * 14, transform: turn }, n.el);
      const t = make("text", { "font-size": size, style: `text-anchor:${left ? "end" : "start"}`, transform: turn }, n.el); ls.forEach((l, k) => { make("tspan", { x: f(n.x + nx * 7), y: f(n.y + ny * 7 + (k - (ls.length - 1) / 2) * lead) }, t).textContent = l; });
    });
    for (const { s, t, el } of edges) { const far = Math.hypot(s.x - t.x, s.y - t.y), c = (n: N) => { const [nx, ny] = dir.get(n)!; return far < 150 ? `${f(n.x - nx * far * 0.5)},${f(n.y - ny * far * 0.5)}` : `${f(n.x + (cx - n.x) * 0.66)},${f(n.y + (cy - n.y) * 0.66)}`; }; el.setAttribute("d", `M${f(s.x)},${f(s.y)}C${c(s)} ${c(t)} ${f(t.x)},${f(t.y)}`); }
    // points along every line, to find the one under the pointer
    runs = edges.map((e) => { const p = e.el as SVGPathElement, l = p.getTotalLength(), n = Math.ceil(l / 7), o: number[] = []; for (let i = 0; i <= n; i++) { const q = p.getPointAtLength((l * i) / n); o.push(q.x, q.y); } return [e, o]; });
    turnRing();
  }
  /** The same on a phone: a tall oval, as large as the names round it leave room for, with the kinds of work down the left and the works round the rest. */
  function phoneRing() {
    gather(input.nodes, joins); const cx = W / 2, cy = H / 2, size = clamp(W / 32.5, 10.5, 14), name = (n: N) => n.short ?? n.label;
    const words = nodes.filter((n) => n.type !== "w"), slots: (N | null)[] = [...words.slice().reverse(), null, ...nodes.filter((n) => n.type === "w"), null], dir = new Map<N, number[]>();
    // even steps along an oval, from the middle of the words' side
    const lay = (rx: number, ry: number) => {
      const R: number[][] = []; let L = 0; for (let i = 0; i <= 1500; i++) { const t = (i / 1500) * 6.28319, x = Math.cos(t) * rx, y = Math.sin(t) * ry; if (i) L += Math.hypot(x - R[i - 1][0], y - R[i - 1][1]); R.push([x, y, L]); }
      let over = [0, 0];
      slots.forEach((n, i) => {
        if (!n) return; const u = (0.5 + (i + 0.5 - words.length / 2) / slots.length + 1) % 1, q = R.find((r) => r[2] >= u * L)!, ax = q[0] / rx / rx, ay = q[1] / ry / ry, m = Math.hypot(ax, ay), nx = ax / m, ny = ay / m, w = wide(name(n), size) + 6;
        n.x = cx + q[0]; n.y = cy + q[1]; dir.set(n, [nx, ny]); over = [Math.max(over[0], Math.abs(q[0] + nx * w) + Math.abs(ny) * 6 + 5 - W / 2), Math.max(over[1], Math.abs(q[1] + ny * w) + Math.abs(nx) * 6 + 3 - H / 2)];
      });
      return over;
    };
    let rx = W / 3, ry = H / 2.6; for (let i = 0; i < 40; i++) { const [a, b] = lay(rx, ry); rx = clamp(rx - a * 0.6, 30, W / 2); ry = clamp(ry - b * 0.6, 60, H / 2); } lay(rx, ry);
    for (const n of nodes) {
      const [nx, ny] = dir.get(n)!, deg = (Math.atan2(ny, nx) * 180) / Math.PI, left = Math.abs(deg) > 90, x = n.x + nx * 5, y = n.y + ny * 5, w = wide(name(n), size), turn = `rotate(${f(left ? deg + 180 : deg)} ${f(x)} ${f(y)})`;
      make("rect", { class: "hit", x: f((left ? x - w : x) - 2), y: f(y - size * 0.62), width: f(w + 4), height: f(size * 1.24), transform: turn }, n.el);
      make("text", { x: f(x), y: f(y), "font-size": f(size), style: `text-anchor:${left ? "end" : "start"}`, transform: turn }, n.el).textContent = name(n);
    }
    for (const { s, t, el } of edges) { const far = Math.hypot(s.x - t.x, s.y - t.y), c = (n: N) => { const [nx, ny] = dir.get(n)!; return far < rx ? `${f(n.x - nx * far * 0.5)},${f(n.y - ny * far * 0.5)}` : `${f(n.x + (cx - n.x) * 0.66)},${f(n.y + (cy - n.y) * 0.5)}`; }; el.setAttribute("d", `M${f(s.x)},${f(s.y)}C${c(s)} ${c(t)} ${f(t.x)},${f(t.y)}`); }
    turnRing();
  }
  let resting: string[] = [];
  function rest(ids: string[]) {
    resting = ids; if (input.shape === 2) return; const on = new Set(ids); svg.classList.toggle("turning", on.size > 0);
    for (const n of nodes) n.el.classList.toggle("turn", on.has(n.id)); for (const e of edges) e.el.classList.toggle("turn", e.t.id !== HUB && on.has(e.s.id) && on.has(e.t.id));
  }
  let runs: [E, number[]][] = [];
  function nearest(x: number, y: number) {
    let best: E | null = null, least = 13 ** 2;
    for (const [e, o] of runs) for (let i = 0; i < o.length; i += 2) { const g = (o[i] - x) ** 2 + (o[i + 1] - y) ** 2; if (g < least) { least = g; best = e; } }
    return best;
  }
  function turnRing() {
    const order = nodes.map((n) => n.id); if (calm) return;
    let i = order.indexOf(HUB) - 1, on: Element[] = [];
    timer = setInterval(() => { if (document.hidden) return; on.forEach((e) => e.classList.remove("turn")); svg.classList.remove("turning"); on = []; if (lit() || line) return; i = (i + 1) % order.length; const n = by[order[i]]; on = [n.el, ...[...n.near].map((m) => m.el), ...edges.filter((e) => e.s === n || e.t === n).map((e) => e.el)]; on.forEach((e) => e.classList.add("turn")); svg.classList.add("turning"); }, 1100);
  }

  /* ---------- what is pointed at ---------- */
  const lit = () => over ?? (held ? by[held] : null) ?? null;
  function light() {
    const c = line ? null : lit(), on = line ? new Set<N>([line.s, line.t]) : c && new Set<N>([c, ...c.near]); frame.classList.toggle("busy", !!on); svg.classList.toggle("at-line", !!line);
    for (const n of nodes) { n.el.classList.toggle("on", !!on?.has(n)); n.el.classList.toggle("sel", n === c); if (!inside) n.el.setAttribute("aria-pressed", String(n.id === held)); }
    for (const e of edges) e.el.classList.toggle("on", e === line || (!!c && (e.s === c || e.t === c))); onLight?.();
  }
  let wait: ReturnType<typeof setTimeout> | undefined, mx = -1, my = -1;
  const point = (n: N | null) => { clearTimeout(wait); if (n === over && !line) return; line = null; over = n; input.over?.(n?.id ?? null); light(); if (!n && free) wait = setTimeout(again, 160); };
  // once the names are back in their places, the one the cursor is resting on is being pointed at after all
  const again = () => { const n = mx < 0 ? null : find(document.elementFromPoint(mx, my)); if (n && !over) point(n); };
  // the network waits a moment before it closes, so that crossing a gap does not set everything moving
  const soon = (n: N | null) => { clearTimeout(wait); if (n !== over || line) wait = setTimeout(() => point(n), look === "network" && !n ? 90 : 0); };
  const find = (t: EventTarget | null) => { const id = (t as Element | null)?.closest?.<SVGElement>(".n, .pic")?.dataset.id; return id ? by[id] : null; };

  /* ---------- moving about, in the network ---------- */
  let view = [0, 0, 1, 1], drag: { x: number; y: number; v: number[]; on: boolean } | null = null, dragged = false; const free = look === "network";
  const put = (v: number[]) => { view = v; svg.setAttribute("viewBox", v.map(f).join(" ")); };
  function glide(to: number[]) { cancelAnimationFrame(slide); if (calm) return put(to); const a = view, t0 = performance.now(), t = (n: number) => { const k = Math.min(1, (n - t0) / 380), z = 1 - (1 - k) ** 3; put(a.map((p, i) => p + (to[i] - p) * z)); if (k < 1) slide = requestAnimationFrame(t); }; slide = requestAnimationFrame(t); }
  function zoom(by: number, x = 0.5, y = 0.5, now = false) { const w = clamp(view[2] / by, W / 4, W * 1.15), z = w / view[2], ax = view[0] + x * view[2], ay = view[1] + y * view[3], to = [ax - (ax - view[0]) * z, ay - (ay - view[1]) * z, w, view[3] * z]; if (now) { cancelAnimationFrame(slide); put(to); } else glide(to); }
  /** everything lit, clear of the panel */
  function show(c: N) {
    const S: Box[] = [c, ...c.near, ...pics], x0 = Math.min(...S.map((b) => b.tx - b.rx)), x1 = Math.max(...S.map((b) => b.tx + b.rx)), y0 = Math.min(...S.map((b) => b.ty - b.ry)), y1 = Math.max(...S.map((b) => b.ty + b.ry)), fw = W - PANEL / K, fh = H - foot, k = clamp(Math.min((fw - 40) / (x1 - x0), (fh - 30) / (y1 - y0)), 0.72, 1.35);
    glide(k >= 1 && x1 < fw - 10 ? [0, 0, W, H] : [(x0 + x1) / 2 - fw / 2 / k, (y0 + y1) / 2 - fh / 2 / k, W / k, H / k]);
  }

  const on = <T extends Event>(type: string, fn: (e: T) => void, o: AddEventListenerOptions = {}) => svg.addEventListener(type, fn as EventListener, { ...o, signal });
  on<PointerEvent>("pointermove", (e) => {
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on && Math.hypot(dx, dy) > 4) { drag.on = true; svg.setPointerCapture(e.pointerId); svg.classList.add("drag"); } if (drag.on) { cancelAnimationFrame(slide); put([drag.v[0] - (dx * drag.v[2]) / svg.clientWidth, drag.v[1] - (dy * drag.v[3]) / svg.clientHeight, drag.v[2], drag.v[3]]); } return; }
    // a name that slid under a resting cursor was not pointed at
    if (e.pointerType !== "mouse" || (e.clientX === mx && e.clientY === my)) return; mx = e.clientX; my = e.clientY; const pic = (e.target as Element).closest(".pic"); if (pic) { clearTimeout(wait); return; }
    const n = find(e.target);
    if (look !== "ring" || n) return soon(n);
    // between the names, the line under the pointer: it and the two names it joins
    const [x, y] = spotOf(e), l = nearest(x, y); if (!l) return soon(null); if (l === line) return;
    clearTimeout(wait); line = l; over = null; input.over?.((l.s.type === "w" ? l.s : l.t).id); light();
  });
  on<PointerEvent>("pointerdown", (e) => { dragged = false; if (free && e.button === 0) drag = { x: e.clientX, y: e.clientY, v: view, on: false }; });
  const drop = () => { dragged = !!drag?.on; drag = null; svg.classList.remove("drag"); }; on("pointerup", drop); on("pointercancel", drop);
  on("pointerleave", () => { mx = my = -1; if (!drag) soon(null); });
  on<WheelEvent>("wheel", (e) => { if (!free) return; e.preventDefault(); const b = svg.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * 0.0022), (e.clientX - b.x) / b.width, (e.clientY - b.y) / b.height, true); }, { passive: false });
  /** Where the pointer is in the drawing. */
  const spotOf = (e: MouseEvent) => { const b = svg.getBoundingClientRect(); return [((e.clientX - b.x) / b.width) * W, ((e.clientY - b.y) / b.height) * H]; };
  on<PointerEvent>("click", (e) => { if (dragged) { dragged = false; return; } let n = find(e.target);
    // a finger is wider than a name: whichever is nearest to it
    if (!n && tallRing) { const [x, y] = spotOf(e), off = (m: N) => { const b = m.el.getBoundingClientRect(), o = svg.getBoundingClientRect(); return Math.hypot(Math.max(0, b.left - o.left - x, x - b.right + o.left), Math.max(0, b.top - o.top - y, y - b.bottom + o.top)); }, near = nodes.map((m) => ({ m, d: off(m) })).sort((a, b) => a.d - b.d)[0]; if (near.d < 14) n = near.m; }
    // a press on a line is a press on whichever of its names is closer
    if (!n && look === "ring") { const [x, y] = spotOf(e), l = nearest(x, y); if (l) n = Math.hypot(l.s.x - x, l.s.y - y) < Math.hypot(l.t.x - x, l.t.y - y) ? l.s : l.t; } line = null; clearTimeout(wait); over = null; input.over?.(null); input.pick(n && n.id !== held ? n.id : null); });
  on<KeyboardEvent>("keydown", (e) => { const n = find(e.target); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); over = null; input.pick(n.id === held ? null : n.id); } });
  on("focusin", (e) => { if ((e.target as Element).matches(":focus-visible")) point(find(e.target)); }); on("focusout", () => soon(null));

  /* ---------- fitting the window ---------- */
  function clear() { cancelAnimationFrame(raf); cancelAnimationFrame(slide); clearInterval(timer); clearTimeout(wait); clearTimeout(idle); raf = 0; onLight = recolour = regrow = null; pics = []; over = null; line = null; runs = []; for (const g of [gE, gN, gP]) g.replaceChildren(); svg.classList.remove("turning"); }
  function draw() {
    const w = frame.clientWidth, phone = look === "mould" && w < 700, plan = input.alone?.plan ?? input.plans?.[phone ? "tall" : "wide"]; clear(); if (w < 50) return;
    if (!input.alone) frame.style.height = phone && plan ? `${Math.round((plan.H * w) / plan.W)}px` : ""; const h = frame.clientHeight; if (h < 50) return;
    // names have a size below which they cannot be read, so a small window is drawn larger and scaled
    tallRing = look === "ring" && !inside && w < 700;
    const q = look === "network" ? Math.max(1, 1150 / w, 760 / h) : look === "ring" && !tallRing ? (input.shape === 2 ? Math.max(1, 900 / w, (inside ? 740 : 810) / h) : Math.max(1, (inside ? 600 : 700) / w, (inside ? 640 : 700) / h)) : 1; K = 1 / q; W = w * q; H = h * q; foot = free ? FOOT * q : 0; put([0, 0, W, H]);
    if (look === "network") { if (input.plans) network(input.plans.net); } else if (look === "ring") ring(); else if (plan) mould(plan, phone);
    svg.classList.add("ready"); light();
  }
  const seen = new IntersectionObserver(([e]) => { unseen = !e.isIntersecting; }); seen.observe(frame);
  let was = "", rz: ReturnType<typeof setTimeout> | undefined;
  const size = () => `${frame.clientWidth}x${frame.clientWidth < 700 ? "" : frame.clientHeight}`; // a phone's bars come and go
  const sized = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(() => { if (size() !== was) { was = size(); draw(); if (free && held && by[held]) show(by[held]); } }, was ? 160 : 0); }); sized.observe(frame);
  const theme = new MutationObserver(() => recolour?.()); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  return {
    hold(id) { held = id; over = null; light(); if (!free || !nodes.length) return; const c = id ? by[id] : null; if (c) show(c); else glide([0, 0, W, H]); },
    // from outside, so nobody has to be told
    point: (id) => { const n = id ? (by[id] ?? null) : null; if (!inside) return soon(n); clearTimeout(wait); line = null; over = n; light(); },
    rest,
    grow: (x, y) => regrow?.(x, y),
    closer: (by) => zoom(by),
    whole: () => glide([0, 0, W, H]),
    stop() { off.abort(); seen.disconnect(); sized.disconnect(); theme.disconnect(); clearTimeout(rz); clear(); svg.classList.remove("ready"); frame.classList.remove("busy"); if (!input.alone) frame.style.height = ""; },
  };
}
