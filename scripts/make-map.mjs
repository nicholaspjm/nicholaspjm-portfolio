// Works out the map page's pictures and slime mould once: where things sit, and
// the routes between them. Run after changing src/content/works.ts or map.ts:
//   npm run make-map
// Writes src/content/map.json, which is committed.
//
// Routes follow the slime-mould rule: a path that is already used is cheaper
// to use again, so links share tubes.
import { writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
// the content files name each other without an ending
registerHooks({ resolve: (name, from, next) => next(/^\.\.?\/.*\/?[^.]+$/.test(name) && !/\.\w+$/.test(name) ? name + ".ts" : name, from) });
const { mapNodes, mapJoins, PIC, lines } = await import("../src/content/map.ts");
const { works } = await import("../src/content/works.ts");

const W = 1300, H = 900, HUB = "touchdesigner";
let s = Number(process.argv[2]) || 77; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

const E = mapJoins, pictured = new Set(works.filter(w => w.still).map(w => w.id));
const N = mapNodes.map(m => {
  const pic = pictured.has(m.id), rows = pic ? lines(m.label).length : 1;
  return { o: m.id, w: pic ? PIC.w : m.label.length * (m.type === "w" ? 7.4 : 6.6) + 26, h: pic ? PIC.h + 4 + rows * 14 : 26, t: m.id === HUB ? "t" : "",
    x: W / 2 + (rnd() - .5) * W * .8, y: H / 2 + (rnd() - .5) * H * .8, vx: 0, vy: 0 };
});
const at = Object.fromEntries(N.map(n => [n.o, n]));
at[HUB].x = W / 2; at[HUB].y = H / 2;

for (let it = 0; it < 2600; it++) {
  const cool = Math.max(.04, 1 - it / 2100);
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
    const a = N[i], b = N[j]; let dx = a.x - b.x || .1, dy = a.y - b.y || .1; const d2 = dx * dx + dy * dy + 60, f = 1500 / d2 * cool;
    a.vx += dx * f * .05; a.vy += dy * f * .05; b.vx -= dx * f * .05; b.vy -= dy * f * .05;
  }
  E.forEach(([p, q]) => { const a = at[p], b = at[q], k = ((a.o === HUB || b.o === HUB) ? .0015 : .02) * cool, dx = b.x - a.x, dy = b.y - a.y; a.vx += dx * k; a.vy += dy * k; b.vx -= dx * k; b.vy -= dy * k; });
  N.forEach(n => { n.vx += (W/2 - n.x) * .0022 * cool; n.vy += (H/2 - n.y) * .003 * cool; if (n.t === "t") { n.vx = n.vy = 0; return; } n.x += Math.max(-14, Math.min(14, n.vx)); n.y += Math.max(-14, Math.min(14, n.vy)); n.vx *= .55; n.vy *= .55; });
  for (let r = 0; r < (it > 2300 ? 14 : 4); r++) for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
    const a = N[i], b = N[j], g = 17, u = Math.min(1, .15 + it/1500), ox = ((a.w + b.w) / 2 + g)*u - Math.abs(a.x - b.x), oy = ((a.h + b.h) / 2 + g)*u - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue;
    const wa = a.t === "t" ? 0 : b.t === "t" ? 1 : .5, wb = 1 - wa;
    if (ox < oy) { const d = Math.sign(a.x - b.x || 1) * ox; a.x += d * wa; b.x -= d * wb; } else { const d = Math.sign(a.y - b.y || 1) * oy; a.y += d * wa; b.y -= d * wb; }
  }
  N.forEach(n => { n.x = Math.max(n.w / 2 + 6, Math.min(W - n.w / 2 - 6, n.x)); n.y = Math.max(n.h / 2 + 6, Math.min(H - n.h / 2 - 6, n.y)); });
}
let over = 0; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if ((N[i].w + N[j].w) / 2 > Math.abs(N[i].x - N[j].x) && (N[i].h + N[j].h) / 2 > Math.abs(N[i].y - N[j].y)) over++;

// --- routes
const G = 8, gw = Math.ceil(W / G), gh = Math.ceil(H / G), own = new Int16Array(gw * gh).fill(-1), flow = new Float32Array(gw * gh), rough = new Float32Array(gw * gh);
N.forEach((n, i) => { for (let y = Math.floor((n.y - n.h / 2 - 3) / G); y <= (n.y + n.h / 2 + 3) / G; y++) for (let x = Math.floor((n.x - n.w / 2 - 3) / G); x <= (n.x + n.w / 2 + 3) / G; x++) if (x >= 0 && y >= 0 && x < gw && y < gh) own[y * gw + x] = i; });
for (let i = 0; i < rough.length; i++) rough[i] = rnd();
for (let k = 0; k < 3; k++) { const c = rough.slice(); for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const i = y * gw + x; rough[i] = (c[i] + c[i - 1] + c[i + 1] + c[i - gw] + c[i + gw]) / 5; } }
const cell = n => Math.min(gh - 1, Math.floor(n.y / G)) * gw + Math.min(gw - 1, Math.floor(n.x / G));
const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
// Coarse numbers make a path miss some short cuts, which is what gives the net
// its fine mesh. Now and then one misses its end entirely, and is walked again
// with exact numbers.
function route(a, b, exact = false) {
  const A = cell(at[a]), B = cell(at[b]), ia = N.indexOf(at[a]), ib = N.indexOf(at[b]), dist = new (exact ? Float64Array : Float32Array)(gw * gh).fill(1e9), from = new Int32Array(gw * gh).fill(-1), heap = [[0, A]]; dist[A] = 0;
  const push = v => { heap.push(v); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return r; };
  while (heap.length) {
    const [d, c] = pop(); if (c === B) break; if (d > dist[c]) continue; const x = c % gw, y = c / gw | 0;
    for (const [dx, dy, l] of D) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue; const k = Y * gw + X, o = own[k];
      const cost = l * (o >= 0 && o !== ia && o !== ib ? 14 : (.75 + rough[k] * .9) / (1 + 5 * Math.sqrt(flow[k])) + .03), nd = d + cost; if (nd < dist[k]) { dist[k] = nd; from[k] = c; push([nd, k]); } }
  }
  const p = []; for (let c = B; c >= 0; c = from[c]) p.push(c); return p.length > 1 || exact ? p.reverse() : route(a, b, true);
}
// every pass: walk all routes on the current trail, then let the trail fade by half and lay it down again
let R = []; const by = E.map((e, i) => i).sort((p, q) => len(E[p]) - len(E[q])); function len([a, b]) { return Math.hypot(at[a].x - at[b].x, at[a].y - at[b].y); }
for (let pass = 0; pass < 7; pass++) { const laid = new Float32Array(gw * gh); by.forEach(i => { R[i] = route(...E[i]); R[i].forEach(c => { laid[c]++; if (!pass) flow[c]++; }); }); for (let c = 0; c < flow.length; c++) flow[c] = flow[c] * .5 + laid[c]; }

// smooth the used cells together so tubes stay shared
const pos = new Map(), nb = new Map(), seg = new Map(), pin = new Set(E.flat().map(o => cell(at[o])));
R.forEach(p => p.forEach((c, i) => { if (!pos.has(c)) { pos.set(c, [(c % gw + .5) * G, ((c / gw | 0) + .5) * G]); nb.set(c, new Set()); } if (i) { const q = p[i - 1]; nb.get(c).add(q); nb.get(q).add(c); const k = Math.min(c, q) + "," + Math.max(c, q); seg.set(k, (seg.get(k) || 0) + 1); } }));
for (let k = 0; k < 22; k++) { const nx = new Map(); pos.forEach((p, c) => { if (pin.has(c)) return nx.set(c, p); let x = 0, y = 0; const S = nb.get(c); S.forEach(q => { x += pos.get(q)[0]; y += pos.get(q)[1]; }); nx.set(c, [p[0] * .4 + x / S.size * .6, p[1] * .4 + y / S.size * .6]); }); nx.forEach((p, c) => pos.set(c, p)); }
const f1 = v => Math.round(v * 10) / 10, P = c => pos.get(c).map(f1).join(",");
const tubes = {}; seg.forEach((n, k) => { const [a, b] = k.split(",").map(Number), w = n > 20 ? 6 : n > 12 ? 4.6 : n > 6 ? 3.4 : n > 3 ? 2.4 : n > 1 ? 1.6 : .9; (tubes[w] ||= []).push(`M${P(a)}L${P(b)}`); });
const edges = E.map((e, i) => [e[0], e[1], "M" + R[i].filter((c, j) => j % 2 === 0 || j === R[i].length - 1).map(P).join("L")]);
writeFileSync(process.argv[3] || "src/content/map.json", JSON.stringify({ W, H, at: Object.fromEntries(N.map(n => [n.o, [f1(n.x), f1(n.y)]])), routes: Object.fromEntries(edges.map(([a, b, d]) => [`${a}>${b}`, d])), tubes: Object.entries(tubes).map(([w, a]) => [Number(w), a.join("")]) }) + "\n");
const lost = edges.filter(e => !e[2].includes("L")).length;
if (over || lost) console.error(`map: ${over} overlaps, ${lost} lost links. Try another seed: npm run make-map 12`);
console.log(N.length, "things,", E.length, "links,", over, "overlaps");
