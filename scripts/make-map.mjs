// Works out where the names of the maps sit: the slime mould for a wide window
// (by hand, then kept apart) and for a phone, with the routes between its names,
// and the network. Run after changing src/content/works.ts or map.ts:
//   npm run make-map
// or, when only a word was renamed, added or merged, with every other name left where it is:
//   npm run make-map -- --keep
// Writes src/content/map.json, which is committed.
//
// Where there is no arrangement by hand, several are tried and the most even
// one is kept; the network is the other way about, in lots. Routes follow the slime-mould rule: a path that is already used
// is cheaper to use again.
import { readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
// the content files name each other without an ending
registerHooks({ resolve: (name, from, next) => next(/^\.\.?\/.*\/?[^.]+$/.test(name) && !/\.\w+$/.test(name) ? name + ".ts" : name, from) });
const { mapNodes, mapJoins, mouldNodes, mouldJoins, HUB } = await import("../src/content/map.ts");
const E = mouldJoins;
/** Set by hand, in a space of 1300 by 840. Anything new starts beside what it is joined to. */
const HAND = { "live-audiovisual-performance": [637, 123], "stage-lighting-design": [100, 534], "music-videos-and-vfx": [1031, 726], "commercial-and-brand-work": [946, 821], "album-artwork": [1227, 604], installations: [686, 773], "interactive-art": [481, 734], "generative-art": [1141, 498], "app-development": [165, 821], "web-development": [295, 757], "software-for-artists": [102, 773], "workshops-and-talks": [1202, 115], touchdesigner: [650, 420], a7x: [152, 210], nabii: [157, 114], threadtour: [69, 162], xx: [104, 19], murph: [214, 66], ravyn: [53, 66], nu: [723, 210], meredith: [385, 25], a3: [417, 219], a326: [472, 121], topia: [417, 73], ryozenji: [654, 258], syserror: [504, 19], pitch26: [495, 171], ftc26: [92, 344], ftc25: [145, 392], thread: [718, 66], handclap: [650, 19], live: [830, 19], cat: [804, 162], pitchffg: [843, 114], nin: [1097, 678], odetari: [1221, 726], smoke: [1177, 821], nike: [1158, 774], cheahdx: [1221, 546], chadstone: [605, 821], hybrid: [763, 821], mach1: [916, 649], forgotten: [547, 468], atmos: [994, 19], organica: [1221, 384], autumn: [1215, 450], cuecue: [37, 821], dream: [438, 805], patchplot: [84, 689], gobo: [172, 693], woven: [310, 821], gum: [1201, 19], touchco: [1231, 67], "tour-and-festival-visuals": [248, 158] };

function arrange(W, H, seed, names = mouldNodes, E = mouldJoins, type) {
const tall = H > W;
let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const N = names.map(m => {
  const big = m.type !== "w", c = type ? type[big ? 0 : 1] : tall ? (big ? 6.9 : 5.6) : (big ? 7.9 : 6.1);
  return { o: m.id, w: m.label.length * c + (m.id === HUB ? 20 : 10), h: type ? type[2] : tall ? 17 : 22, t: m.id === HUB ? "t" : "",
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
const kindsOf = names.map(m => m.type);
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
return { N, E, at, W, H, rnd, over, score: Math.sqrt(c.reduce((s, v) => s + (v - a) ** 2, 0) / c.length) / a + far * 9 + over * 2 };
}

function grow({ N, E, at, W, H, rnd }) {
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
/**
 * Things that belong together lie together, with open space between one lot and
 * the next. Every kind of work pulls its own works in close, words that share
 * works pull each other, and lots that share nothing push apart. Nothing evens
 * it out afterwards; names are only kept from touching.
 */
function network(seed) {
  const W = 1180, H = 800; let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const N = mapNodes.map(m => ({ id: m.id, w: m.type === "w", rx: m.label.length * (m.id === HUB ? 4.3 : 2.9) + (m.type === "w" ? 4 : 8), ry: m.id === HUB ? 14 : 10, x: (rnd() - .5) * 700, y: (rnd() - .5) * 460, vx: 0, vy: 0, near: [] })), by = Object.fromEntries(N.map(n => [n.id, n])), hub = by[HUB];
  for (const [a, b] of mapJoins) { by[a].near.push(by[b]); by[b].near.push(by[a]); }
  const own = mapJoins.filter(j => !j.includes(HUB)), count = n => n.near.filter(o => o !== hub).length;
  const apart = (p, g = 1) => { while (p--) { for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j], ox = (a.rx + b.rx + 14) * g - Math.abs(a.x - b.x), oy = (a.ry + b.ry + 9) * g - Math.abs(a.y - b.y); if (ox <= 0 || oy <= 0) continue; if (ox < oy * 1.6) { const d = Math.sign(b.x - a.x || 1) * ox / 2; a.x -= d; b.x += d; } else { const d = Math.sign(b.y - a.y || 1) * oy / 2; a.y -= d; b.y += d; } } } };
  for (let al = 1; al > .004; al *= .988) {
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      // two words push hard, which is what opens the space between the lots
      const a = N[i], b = N[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.3, q = al * (a.w && b.w ? 34 : a.w || b.w || a === hub || b === hub ? 60 : 210) / Math.max(400, dx * dx + dy * dy) * 6; a.vx -= dx * q; a.vy -= dy * q; b.vx += dx * q; b.vy += dy * q;
    }
    for (const [p, q] of own) { const a = by[p], b = by[q], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy * 1.5) || 1, k = (l - 46) / l * al * .62 / Math.min(count(a), count(b)); a.vx += dx * k * .5; a.vy += dy * k * .5; b.vx -= dx * k * .5; b.vy -= dy * k * .5; }
    // nearly everything is made in TouchDesigner, so it belongs to no lot and stays in the thick of them
    for (const n of hub.near) { hub.vx += (n.x - hub.x) * .02 * al; hub.vy += (n.y - hub.y) * .02 * al; }
    for (const n of N) { n.vx = (n.vx - n.x * .010 * al) * .6; n.vy = (n.vy - n.y * .022 * al) * .6; n.x += n.vx; n.y += n.vy; }
    apart(1, .4 + .6 * (1 - al));
  }
  // to the size of the sheet, the same amount each way
  for (const [k, r, size] of [["x", "rx", W], ["y", "ry", H]]) { const lo = Math.min(...N.map(n => n[k] - n[r])), hi = Math.max(...N.map(n => n[k] + n[r])), z = (size - 16) / (hi - lo); N.forEach(n => { n[k] = 8 + (n[k] - lo) * z; }); }
  // and part of the way to being evenly spread, so that no side of the sheet is left bare
  for (const [k, r, size] of [["x", "rx", W], ["y", "ry", H]]) [...N].sort((a, b) => a[k] - b[k]).forEach((n, i) => { n[k] = n[k] * .62 + (n[r] + 8 + (size - 2 * n[r] - 16) * i / (N.length - 1)) * .38; });
  const keep = () => N.forEach(n => { n.x = Math.max(n.rx + 6, Math.min(W - n.rx - 6, n.x)); n.y = Math.max(n.ry + 4, Math.min(H - n.ry - 4, n.y)); });
  for (let i = 0; i < 160; i++) { apart(1); keep(); }
  // short joins, few of them crossing, and room left over
  let cross = 0; const L = own.map(([p, q]) => [by[p], by[q]]), side = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [a, b] = L[i], [c, d] = L[j]; if (a === c || a === d || b === c || b === d) continue; if (side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) cross++; }
  const far = L.reduce((s, [a, b]) => s + Math.hypot(a.x - b.x, a.y - b.y), 0) / L.length, free = (() => { let e = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const cx = (x + .5) * W / 9, cy = (y + .5) * H / 8; if (!N.some(n => Math.abs(n.x - cx) < n.rx + W / 18 && Math.abs(n.y - cy) < n.ry + H / 16)) e++; } return e; })();
  const over = N.reduce((s, a, i) => s + N.slice(i + 1).filter(b => Math.abs(a.x - b.x) < a.rx + b.rx && Math.abs(a.y - b.y) < a.ry + b.ry).length, 0);
  const mid = N.reduce((p, n) => [p[0] + n.x * n.rx, p[1] + n.y * n.rx, p[2] + n.rx], [0, 0, 0]), off = Math.hypot(mid[0] / mid[2] - W / 2, mid[1] / mid[2] - H / 2);
  // how unevenly the names lie over sixteen parts of the sheet
  const part = Array(16).fill(0); N.forEach(n => { part[Math.min(3, n.y / H * 4 | 0) * 4 + Math.min(3, n.x / W * 4 | 0)] += n.rx * n.ry; }); const mean = part.reduce((a, b) => a + b) / 16, uneven = Math.sqrt(part.reduce((s, v) => s + (v - mean) ** 2, 0) / 16) / mean;
  // kinds with no work in common should not look as if they had
  const D = N.filter(n => !n.w && n !== hub); let odd = 0; for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) if (!D[i].near.includes(D[j]) && !D[i].near.some(o => o !== hub && D[j].near.includes(o))) odd += Math.max(0, 1 - Math.hypot(D[i].x - D[j].x, (D[i].y - D[j].y) * 1.4) / 190);
  return { odd, score: odd * 1.6 + cross / 20 + far / 40 + off / 40 + over * 5 + uneven * 5 + free / 8, uneven, cross, far, free, over, W, H, at: Object.fromEntries(N.map(n => [n.id, [Math.round(n.x), Math.round(n.y)]])) };
}

const plans = {};
if (process.argv.includes("--keep")) {
  const old = JSON.parse(readFileSync("src/content/map.json", "utf8"));
  // a new name starts where the ones that went were, or if none did beside the kinds it belongs to, and only what it touches makes way
  const settle = (N, { W, H, at }, gap) => {
    const gone = Object.keys(at).filter(o => !N.some(n => n.o === o)).map(o => at[o]), from = gone.length ? [0, 1].map(k => gone.reduce((t, p) => t + p[k], 0) / gone.length) : null;
    // the nearest open ground to the kinds it belongs to
    const open = n => { const to = mapJoins.filter(j => j.includes(n.o)).map(j => at[j[0] === n.o ? j[1] : j[0]]).filter(Boolean); if (!to.length) return [W / 2, H / 2]; let best = null, least = Infinity;
      for (let y = n.h / 2 + 8; y < H - n.h / 2 - 8; y += 4) for (let x = n.w / 2 + 8; x < W - n.w / 2 - 8; x += 4) { const d = to.reduce((s, p) => s + Math.hypot(p[0] - x, p[1] - y), 0); if (d >= least) continue;
        if (N.every(o => !at[o.o] || Math.abs(at[o.o][0] - x) > (o.w + n.w) / 2 + gap + 4 || Math.abs(at[o.o][1] - y) > (o.h + n.h) / 2 + gap + 4)) { best = [x, y]; least = d; } }
      return best ?? to[0]; };
    N.forEach(n => { [n.x, n.y] = at[n.o] ?? from ?? open(n); });
    for (let r = 0; r < 400; r++) for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const a = N[i], b = N[j], ox = (a.w + b.w) / 2 + gap - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + gap - Math.abs(a.y - b.y); if (ox <= 0.01 || oy <= 0.01) continue;
      if (ox < oy) { const d = Math.sign(a.x - b.x || 1) * ox / 2; a.x += d; b.x -= d; } else { const d = Math.sign(a.y - b.y || 1) * oy / 2; a.y += d; b.y -= d; }
      for (const n of [a, b]) { n.x = Math.max(n.w / 2 + 6, Math.min(W - n.w / 2 - 6, n.x)); n.y = Math.max(n.h / 2 + 6, Math.min(H - n.h / 2 - 6, n.y)); }
    }
    const moved = N.filter(n => at[n.o] && Math.hypot(n.x - at[n.o][0], n.y - at[n.o][1]) > 3).map(n => n.o); console.log("moved", moved.length, moved.join(" "));
  };
  for (const name of ["wide", "tall"]) { const best = arrange(old[name].W, old[name].H, 77); settle(best.N, old[name], name === "tall" ? 3 : 6); plans[name] = grow(best); }
  const N = mapNodes.map(m => ({ o: m.id, w: m.label.length * (m.id === HUB ? 8.6 : 5.8) + (m.type === "w" ? 8 : 16), h: m.id === HUB ? 28 : 20 })); settle(N, old.net, 4);
  plans.net = { ...old.net, at: Object.fromEntries(N.map(n => [n.o, [Math.round(n.x), Math.round(n.y)]])) };
} else {
for (const [name, W, H, tries] of [["wide", 1300, 840, 8], ["tall", 390, 1080, 8]]) {
  const best = Array.from({ length: tries }, (_, i) => arrange(W, H, 77 + i * 131)).sort((a, b) => a.score - b.score)[0];
  plans[name] = grow(best);
  console.log(name, best.N.length, "names,", E.length, "links,", best.over, "overlaps, evenness", best.score.toFixed(2));
}
const net = Array.from({ length: 90 }, (_, i) => network(101 + i * 977)).sort((a, b) => a.score - b.score);
console.log("network", net[0].score.toFixed(2), "of", net.at(-1).score.toFixed(2), "crossings", net[0].cross, "strangers", net[0].odd.toFixed(1), "length", net[0].far | 0, "uneven", net[0].uneven.toFixed(2), "empty", net[0].free, "of 72, overlaps", net[0].over);
plans.net = { W: net[0].W, H: net[0].H, at: net[0].at, routes: {} };
}
writeFileSync("src/content/map.json", JSON.stringify(plans) + "\n");
