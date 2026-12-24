/**
 * Roads for the slime mould between boxes that are only known once the page is
 * laid out: the front page of a phone (phone-mould.tsx). The other maps have
 * theirs worked out ahead of time, in the same way, by scripts/make-map.mjs.
 */
import type { Plan } from "./practice-engine";

/** Where something sits: its middle, and its whole width and height. */
export interface Spot { x: number; y: number; w: number; h: number }

const G = 8, WAYS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];

export function roads(W: number, H: number, at: Record<string, Spot>, joins: [string, string][]): Plan {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const gw = Math.ceil(W / G), gh = Math.ceil(H / G), ids = Object.keys(at), own = new Int16Array(gw * gh).fill(-1), rough = new Float32Array(gw * gh).map(rnd), flow = new Float32Array(gw * gh);
  ids.forEach((id, i) => { const n = at[id]; for (let y = Math.max(0, Math.floor((n.y - n.h / 2 - 5) / G)); y < gh && y <= (n.y + n.h / 2 + 5) / G; y++) for (let x = Math.max(0, Math.floor((n.x - n.w / 2 - 5) / G)); x < gw && x <= (n.x + n.w / 2 + 5) / G; x++) own[y * gw + x] = i; });
  for (let k = 0; k < 3; k++) { const c = rough.slice(); for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const i = y * gw + x; rough[i] = (c[i] + c[i - 1] + c[i + 1] + c[i - gw] + c[i + gw]) / 5; } }
  // a road along the very edge would look like a frame
  const rim = (x: number, y: number) => (x < 2 || y < 2 || x > gw - 3 || y > gh - 3 ? 2.6 : 1);
  const cell = (n: Spot) => Math.max(0, Math.min(gh - 1, Math.floor(n.y / G))) * gw + Math.max(0, Math.min(gw - 1, Math.floor(n.x / G)));

  // the cheapest way across, where ground already walked costs much less, so that roads run together into a trunk, and other boxes cost a lot
  function route([a, b]: [string, string]) {
    const A = cell(at[a]), B = cell(at[b]), ia = ids.indexOf(a), ib = ids.indexOf(b), dist = new Float64Array(gw * gh).fill(1e9), from = new Int32Array(gw * gh).fill(-1), heap: [number, number][] = [[0, A]]; dist[A] = 0;
    const push = (v: [number, number]) => { heap.push(v); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const r = heap[0], l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return r; };
    while (heap.length) {
      const [d, c] = pop(); if (c === B) break; if (d > dist[c]) continue; const x = c % gw, y = (c / gw) | 0;
      for (const [dx, dy, l] of WAYS) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue; const k = Y * gw + X, o = own[k], nd = d + l * (o >= 0 && o !== ia && o !== ib ? 14 : (rim(X, Y) * (0.6 + rough[k] * 1.2)) / (1 + 5 * Math.sqrt(flow[k])) + 0.03); if (nd < dist[k]) { dist[k] = nd; from[k] = c; push([nd, k]); } }
    }
    const p: number[] = []; for (let c = B; c >= 0; c = from[c]) p.push(c); return p.reverse();
  }
  let R: number[][] = [];
  for (let pass = 0; pass < 5; pass++) { const laid = new Float32Array(gw * gh); R = joins.map((j) => { const p = route(j); for (const c of p) { laid[c]++; if (!pass) flow[c]++; } return p; }); for (let c = 0; c < flow.length; c++) flow[c] = flow[c] * 0.5 + laid[c]; }

  // the used cells are smoothed together, so that shared roads stay shared
  let pos = new Map<number, number[]>(); const near = new Map<number, Set<number>>(), pin = new Set(joins.flat().map((id) => cell(at[id])));
  for (const p of R) p.forEach((c, i) => { if (!pos.has(c)) { pos.set(c, [((c % gw) + 0.5) * G, (((c / gw) | 0) + 0.5) * G]); near.set(c, new Set()); } if (i) { near.get(c)!.add(p[i - 1]); near.get(p[i - 1])!.add(c); } });
  for (let k = 0; k < 12; k++) { const next = new Map<number, number[]>(); pos.forEach((p, c) => { const S = near.get(c)!; if (pin.has(c) || !S.size) return next.set(c, p); let x = 0, y = 0; for (const q of S) { x += pos.get(q)![0]; y += pos.get(q)![1]; } next.set(c, [p[0] * 0.4 + (x / S.size) * 0.6, p[1] * 0.4 + (y / S.size) * 0.6]); }); pos = next; }
  // and nothing that grows is straight
  pos.forEach((p, c) => { if (pin.has(c)) return; const [x, y] = p; p[0] += 3 * Math.sin(y * 0.05 + x * 0.02) + 1.2 * Math.sin(y * 0.13 + 1); p[1] += 2.4 * Math.sin(x * 0.06 + y * 0.03 + 2); });
  const routes: Plan["routes"] = {};
  joins.forEach(([a, b], i) => { if (R[i].length > 1) routes[`${a}>${b}`] = "M" + R[i].map((c) => pos.get(c)!.map((v) => v.toFixed(1)).join(",")).join("L"); });
  return { W, H, at: Object.fromEntries(ids.map((id) => [id, [at[id].x, at[id].y]])), routes };
}

/** Loose points in the open ground between boxes, for the mould to find on its way. */
export function crumbs(W: number, H: number, at: Record<string, Spot>, apart: number, top: number): [number, number][] {
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, out: [number, number][] = [], boxes = Object.values(at);
  for (let go = 0; go < 1400; go++) {
    const x = 16 + rnd() * (W - 32), y = top + rnd() * (H - top - 16);
    if (boxes.some((b) => Math.abs(b.x - x) < b.w / 2 + 16 && Math.abs(b.y - y) < b.h / 2 + 16) || out.some(([a, b]) => Math.hypot(a - x, b - y) < apart)) continue; out.push([x, y]);
  }
  return out;
}
