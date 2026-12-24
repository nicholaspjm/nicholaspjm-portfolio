// Works out where the names of the maps sit: the slime mould for a wide window
// (by hand, then kept apart) and for a phone, with the routes between its names,
// and the network. Run after changing src/content/works.ts or map.ts:
//   npm run make-map
// Writes src/content/map.json, which is committed.
//
// Where there is no arrangement by hand, several are tried and the most even
// one is kept. Routes follow the slime-mould rule: a path that is already used
// is cheaper to use again.
import { writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
// the content files name each other without an ending
registerHooks({ resolve: (name, from, next) => next(/^\.\.?\/.*\/?[^.]+$/.test(name) && !/\.\w+$/.test(name) ? name + ".ts" : name, from) });
const { mapNodes, mapJoins, mouldNodes, mouldJoins, HUB } = await import("../src/content/map.ts");
const E = mouldJoins;
/** Set by hand, in a space of 1300 by 840. Anything new starts beside what it is joined to. */
const HAND = { "live-audiovisual-performance": [637, 123], "stage-lighting-design": [100, 534], "music-videos-and-vfx": [1031, 726], "commercial-and-brand-work": [946, 821], "album-artwork": [1227, 604], installations: [686, 773], "interactive-art": [481, 734], "generative-art": [1141, 498], "app-development": [165, 821], "web-development": [295, 757], "software-for-artists": [102, 773], "workshops-and-talks": [1202, 115], touchdesigner: [650, 420], a7x: [152, 210], nabii: [157, 114], threadtour: [69, 162], xx: [104, 19], murph: [214, 66], ravyn: [53, 66], nu: [723, 210], meredith: [385, 25], a3: [417, 219], a326: [472, 121], topia: [417, 73], ryozenji: [654, 258], syserror: [504, 19], pitch26: [495, 171], ftc26: [92, 344], ftc25: [145, 392], thread: [718, 66], handclap: [650, 19], live: [830, 19], cat: [804, 162], pitchffg: [843, 114], nin: [1097, 678], odetari: [1221, 726], smoke: [1177, 821], nike: [1158, 774], cheahdx: [1221, 546], chadstone: [605, 821], hybrid: [763, 821], mach1: [916, 649], forgotten: [547, 468], atmos: [994, 19], organica: [1221, 384], autumn: [1215, 450], cuecue: [37, 821], dream: [438, 805], patchplot: [84, 689], gobo: [172, 693], woven: [310, 821], gum: [1201, 19], touchco: [1231, 67], "tour-visuals": [150, 165], "festival-stage-visuals": [345, 150] };

function arrange(W, H, seed) {
const tall = H > W;
let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const N = mouldNodes.map(m => {
  const big = m.type !== "w", c = tall ? (big ? 6.9 : 5.6) : (big ? 7.9 : 6.1);
  return { o: m.id, w: m.label.length * c + (m.id === HUB ? 20 : 10), h: tall ? 17 : 22, t: m.id === HUB ? "t" : "",
    x: W / 2 + (rnd() - .5) * W * .8, y: H / 2 + (rnd() - .5) * H * .8, vx: 0, vy: 0 };
});
const at = Object.fromEntries(N.map(n => [n.o, n]));
at[HUB].x = W / 2; at[HUB].y = H / 2;
if (!tall) N.forEach(n => { const p = HAND[n.o] ?? HAND[E.find(e => e[0] === n.o)?.[1]]; if (p) { n.x = p[0]; n.y = p[1]; } });

const run = (from, to) => { for (let it = from; it < to; it++) {
  const cool = Math.max(.04, 1 - it / 2100);
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
    const a = N[i], b = N[j]; let dx = a.x - b.x || .1, dy = a.y - b.y || .1; const d2 = dx * dx + dy * dy + 60, f = 2600 * Math.sqrt((a.w + 40) * (b.w + 40)) / 130 / d2 * cool;
    a.vx += dx * f * .05; a.vy += dy * f * .05; b.vx -= dx * f * .05; b.vy -= dy * f * .05;
  }
  E.forEach(([p, q]) => { const a = at[p], b = at[q], k = ((a.o === HUB || b.o === HUB) ? .0006 : tall ? .012 : .016) * cool, dx = b.x - a.x, dy = b.y - a.y; a.vx += dx * k; a.vy += dy * k; b.vx -= dx * k; b.vy -= dy * k; });
  N.forEach(n => { n.vx += (W/2 - n.x) * .0022 * (tall ? 2 : 1) * cool; n.vy += (H/2 - n.y) * .003 * (tall ? .3 : 1) * cool; if (n.t === "t") { n.vx = n.vy = 0; return; } n.x += Math.max(-14, Math.min(14, n.vx)); n.y += Math.max(-14, Math.min(14, n.vy)); n.vx *= .55; n.vy *= .55; });
  for (let r = 0; r < (it > 2300 ? 14 : 4); r++) for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
    const a = N[i], b = N[j], g = tall ? 9 : 22, u = Math.min(1, .15 + it/1500), ox = ((a.w + b.w) / 2 + g)*u - Math.abs(a.x - b.x), oy = ((a.h + b.h) / 2 + g)*u - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue;
    const wa = a.t === "t" ? 0 : b.t === "t" ? 1 : .5, wb = 1 - wa;
    if (ox < oy) { const d = Math.sign(a.x - b.x || 1) * ox; a.x += d * wa; b.x -= d * wb; } else { const d = Math.sign(a.y - b.y || 1) * oy; a.y += d * wa; b.y -= d * wb; }
  }
  N.forEach(n => { n.x = Math.max(n.w / 2 + 6, Math.min(W - n.w / 2 - 6, n.x)); n.y = Math.max(n.h / 2 + 6, Math.min(H - n.h / 2 - 6, n.y)); });
} };
if (!tall) {
  N.forEach((n, i) => { n.rx = n.w / 2; n.ry = n.h / 2; n.stay = n.o === HUB ? 0 : mouldNodes[i].type === "d" ? 130 : 400; });
  even(N, W, H, E.map(([a, b]) => [at[a], at[b], b === HUB ? .15 : 1]), { seed, pad: 20 }); run(2590, 2600);
} else {
run(0, 1500);
// two names of a kind change places whenever that brings them nearer what they are joined to
const links = Object.fromEntries(N.map(n => [n.o, E.filter(e => e.includes(n.o)).map(e => [e[0] === n.o ? e[1] : e[0], e.includes(HUB) ? .15 : 1])]));
const cost = n => links[n.o].reduce((s, [o, k]) => s + k * Math.hypot(n.x - at[o].x, n.y - at[o].y), 0), swap = (a, b) => { [a.x, b.x] = [b.x, a.x]; [a.y, b.y] = [b.y, a.y]; };
const kindsOf = mouldNodes.map(m => m.type);
for (let round = 0; round < 4; round++) {
  for (let more = true, go = 0; more && go < 30; go++) { more = false; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { if (kindsOf[i] !== kindsOf[j]) continue; const a = N[i], b = N[j], was = cost(a) + cost(b); swap(a, b); if (cost(a) + cost(b) < was - 1) more = true; else swap(a, b); } }
  run(round < 3 ? 1500 : 1900, round < 3 ? 1640 : 2600);
}
}
let over = 0; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) if ((N[i].w + N[j].w) / 2 > Math.abs(N[i].x - N[j].x) && (N[i].h + N[j].h) / 2 > Math.abs(N[i].y - N[j].y)) over++;

// how evenly the sheet is filled, ink in each of 24 parts, and how near each work is to its kinds
const cx = tall ? 3 : 6, cy = tall ? 8 : 4, c = new Float32Array(cx * cy);
N.forEach(n => { for (let u = -.4; u < .5; u += .2) c[Math.min(cy - 1, n.y / H * cy | 0) * cx + Math.max(0, Math.min(cx - 1, (n.x + n.w * u) / W * cx | 0))] += n.w * n.h / 5; });
const a = c.reduce((s, v) => s + v, 0) / c.length, own = E.filter(e => e[1] !== HUB), far = own.reduce((s, [p, q]) => s + Math.hypot(at[p].x - at[q].x, at[p].y - at[q].y), 0) / own.length / Math.hypot(W, H);
return { N, at, W, H, rnd, over, score: Math.sqrt(c.reduce((s, v) => s + (v - a) ** 2, 0) / c.length) / a + far * 9 + over * 2 };
}

function grow({ N, at, W, H, rnd }) {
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
const edges = E.map((e, i) => [e[0], e[1], "M" + R[i].filter((c, j) => j % 2 === 0 || j === R[i].length - 1).map(P).join("L")]);
const lost = edges.filter(e => !e[2].includes("L")).length; if (lost) console.error(`map: ${lost} lost links`);
return { W, H, at: Object.fromEntries(N.map(n => [n.o, [f1(n.x), f1(n.y)]])), routes: Object.fromEntries(edges.map(([a, b, d]) => [`${a}>${b}`, d])) };
}

/* ---------- evening out ---------- */
/**
 * Moves names about, a little less each time, until no part of the sheet is
 * crowded and none is empty, while each stays close to what it is joined to.
 * `n.stay` is how far a name may wander from where it began.
 */
function even(N, W, H, pairs, { seed = 1, pull = .16, wide = .62, pad = 12 } = {}) {
  let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const R = Math.sqrt(W * H / N.length) * wide, soft = 2 * R * R, near = new Map(N.map(n => [n, []])), U = [-.75, 0, .75];
  pairs.forEach(([a, b, k]) => { near.get(a).push([b, k]); near.get(b).push([a, k]); }); N.forEach(n => { n.x0 = n.x; n.y0 = n.y; });
  const cost = n => {
    let e = 0;
    for (const m of N) if (m !== n) { const dy = (n.y - m.y) * 1.3; for (const u of U) for (const v of U) { const dx = n.x + u * n.rx - m.x - v * m.rx; e += Math.exp(-(dx * dx + dy * dy) / soft) / 3; } if (Math.abs(n.x - m.x) < n.rx + m.rx + pad && Math.abs(n.y - m.y) < n.ry + m.ry + pad * .7) e += 6; }
    // the edge of the sheet pushes back as if the same name stood behind it
    for (const d of [n.x - n.rx * .5, W - n.x - n.rx * .5]) e += Math.exp(-(4 * d * d) / soft) * 1.6; for (const d of [n.y, H - n.y]) e += Math.exp(-(4 * d * d * 1.69) / soft) * 1.6;
    for (const [m, k] of near.get(n)) e += pull * k * Math.hypot(n.x - m.x, (n.y - m.y) * 1.2) / R;
    const far = Math.hypot(n.x - n.x0, n.y - n.y0) - n.stay; return far > 0 ? e + far / 10 : e;
  };
  for (let t = 1; t > .01; t *= .985) for (const n of N) {
    if (!n.stay) continue; const x = n.x, y = n.y, was = cost(n), r = 20 + 260 * t, a = rnd() * 6.283, d = Math.sqrt(rnd()) * r;
    n.x = Math.max(n.rx + 6, Math.min(W - n.rx - 6, x + Math.cos(a) * d)); n.y = Math.max(n.ry + 5, Math.min(H - n.ry - 5, y + Math.sin(a) * d));
    if (cost(n) > was + -Math.log(rnd() + 1e-9) * .12 * t) { n.x = x; n.y = y; }
  }
}

/* ---------- network ---------- */
function network(seed) {
  const W = 1180, H = 800; let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const N = mapNodes.map(m => ({ id: m.id, w: m.type === "w", rx: m.label.length * (m.id === HUB ? 4.3 : 2.9) + (m.type === "w" ? 4 : 8), ry: m.id === HUB ? 14 : 10, x: rnd() - .5, y: rnd() - .5, vx: 0, vy: 0, near: [] })), by = Object.fromEntries(N.map(n => [n.id, n]));
  for (const [a, b] of mapJoins) { by[a].near.push(by[b]); by[b].near.push(by[a]); }
  N.forEach(n => { n.x *= 900; n.y *= 600; }); const hub = by[HUB];
  for (let al = 1; al > .004; al *= .982) {
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.25, q = al / Math.max(60, dx * dx + dy * dy) * (150 + a.rx + b.rx) * .7; a.vx -= dx * q; a.vy -= dy * q; b.vx += dx * q; b.vy += dy * q; }
    for (const [p, q] of mapJoins) { const a = by[p], b = by[q], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, k = (l - 90) / l * al * (b === hub ? .012 : .5 / Math.min(a.near.length, b.near.length)); a.vx += dx * k * .5; a.vy += dy * k * .5; b.vx -= dx * k * .5; b.vy -= dy * k * .5; }
    for (const n of N) { n.vx = (n.vx - n.x * .02 * al) * .58; n.vy = (n.vy - n.y * .03 * al) * .58; n.x += n.vx; n.y += n.vy; if (n === hub) n.x = n.y = 0; }
  }
  // spread evenly over the window, with the middle kept in the middle
  for (const [k, size] of [["x", W], ["y", H]]) {
    const o = [...N].sort((a, b) => a[k] - b[k]), c = o.indexOf(hub), m = Math.max(...N.map(n => Math.abs(n[k])));
    const even = o.map((n, i) => (i < c ? (i - c) / c : (i - c) / (o.length - 1 - c)) * .5 * .72 + n[k] / m * .5 * .28);
    o.forEach((n, i) => { n[k] = size / 2 + even[i] * (size - 2 * (k === "x" ? 70 : 14)); });
  }
  const apart = (p) => { while (p--) { for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j], ox = a.rx + b.rx + 16 - Math.abs(a.x - b.x), oy = a.ry + b.ry + 14 - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue; const ka = a === hub ? 0 : b === hub ? 1 : .5; if (ox < oy) { const d = Math.sign(b.x - a.x || 1) * ox; a.x -= d * ka; b.x += d * (1 - ka); } else { const d = Math.sign(b.y - a.y || 1) * oy; a.y -= d * ka; b.y += d * (1 - ka); } } for (const n of N) { n.x = Math.max(n.rx + 6, Math.min(W - n.rx - 6, n.x)); n.y = Math.max(n.ry + 4, Math.min(H - n.ry - 4, n.y)); } } };
  const cost = n => n.near.reduce((s, o) => s + (o === hub ? .1 : n === hub ? 0 : 1) * Math.hypot(n.x - o.x, n.y - o.y), 0), swap = (a, b) => { [a.x, b.x] = [b.x, a.x]; [a.y, b.y] = [b.y, a.y]; };
  for (let go = 0; go < 3; go++) { for (let more = true, k = 0; more && k < 20; k++) { more = false; for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j]; if (a === hub || b === hub || a.w !== b.w) continue; const was = cost(a) + cost(b); swap(a, b); if (cost(a) + cost(b) < was - 1) more = true; else swap(a, b); } } apart(120); }
  N.forEach(n => { n.stay = n === hub ? 0 : 500; });
  even(N, W, H, mapJoins.map(([a, b]) => [by[a], by[b], b === HUB ? .1 : 1 / Math.sqrt(Math.min(by[a].near.length, by[b].near.length))]), { seed }); apart(120);
  const c = new Float32Array(24); N.forEach(n => { for (let u = -.8; u < 1; u += .4) c[Math.min(3, n.y / H * 4 | 0) * 6 + Math.max(0, Math.min(5, (n.x + n.rx * u) / W * 6 | 0))] += n.rx * n.ry / 5; });
  const a = c.reduce((s, v) => s + v, 0) / 24, own = mapJoins.filter(j => j[1] !== HUB), far = own.reduce((s, [p, q]) => s + Math.hypot(by[p].x - by[q].x, by[p].y - by[q].y), 0) / own.length / W;
  return { score: Math.sqrt(c.reduce((s, v) => s + (v - a) ** 2, 0) / 24) / a + far * 5, W, H, at: Object.fromEntries(N.map(n => [n.id, [Math.round(n.x), Math.round(n.y)]])) };
}

const plans = {};
for (const [name, W, H, tries] of [["wide", 1300, 840, 8], ["tall", 390, 1080, 8]]) {
  const best = Array.from({ length: tries }, (_, i) => arrange(W, H, 77 + i * 131)).sort((a, b) => a.score - b.score)[0];
  plans[name] = grow(best);
  console.log(name, best.N.length, "names,", E.length, "links,", best.over, "overlaps, evenness", best.score.toFixed(2));
}
const net = Array.from({ length: 16 }, (_, i) => network(101 + i * 977)).sort((a, b) => a.score - b.score);
console.log("network", net[0].score.toFixed(2), "of", net.at(-1).score.toFixed(2));
plans.net = { W: net[0].W, H: net[0].H, at: net[0].at, routes: {} };
writeFileSync("src/content/map.json", JSON.stringify(plans) + "\n");
