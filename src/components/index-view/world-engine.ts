/**
 * Draws the world (world-map.tsx): where the work has been, and what joins one
 * place to another. A tour is a line from city to city in the order it went;
 * anything shown once is joined to where it was made. Three ways to see it:
 *
 * 1 both: a globe and a flat sheet at the same time. A place on one is joined
 *   to itself on the other, and the globe turns to follow a tour as it is drawn.
 * 2 round: the whole world seen from one place, every other at its true
 *   distance and direction. Pressing one rolls the world over to it.
 * 3 standing: the sheet laid down, with the journeys standing up from it.
 *
 * The globe, the round one and the sheet can all be turned by dragging.
 */
import { land, places, tours, water } from "@/content/world";

export interface WorldInput { way: number; pick(id: string | null): void; over(id: string | null): void }
export interface WorldHandle { light(ids: string[], tour: string | null): void; centre(id: string | null): void; stop(): void }

const RW = 1440, RH = 720, RAD = Math.PI / 180, FACE = "Arial, Helvetica, sans-serif", HOME = places[0].id;
/** Land that is near nothing, and how near is near, in degrees. */
const BARE = 255, NEAR = 15;
/** The sheet: its top and bottom edge, and the longitude it is cut along. */
const TOP = 76, FOOT = -56, FROM = -25;
const up = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)) / RAD;
const TALL = up(TOP) - up(FOOT);
const unit = ([lon, lat]: number[]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const back2 = (z: number[]) => [Math.atan2(z[1], z[0]) / RAD, Math.asin(Math.max(-1, Math.min(1, z[2]))) / RAD];
const spin = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Part of the way from one place to another, the short way round. */
function between(a: number[], b: number[]) { const u = unit(a), v = unit(b), g = Math.acos(clamp(u[0] * v[0] + u[1] * v[1] + u[2] * v[2], -1, 1)), s = Math.sin(g) || 1; return { g, at: (f: number) => (g < 1e-4 ? a : back2([0, 1, 2].map((o) => (u[o] * Math.sin((1 - f) * g) + v[o] * Math.sin(f * g)) / s))) }; }

/** For every quarter of a degree, whose land it is: 0 for the sea, BARE for nobody's. */
let shared: Uint8Array | null = null;
function share() {
  if (shared) return shared;
  const cv = document.createElement("canvas"); cv.width = RW; cv.height = RH; const c = cv.getContext("2d", { willReadFrequently: true })!;
  const shape = (list: number[][]) => { c.beginPath(); for (const p of list) for (const turn of [-360, 0, 360]) { for (let i = 0; i < p.length; i += 2) { const x = (p[i] + turn + 180) * 4, y = (90 - p[i + 1]) * 4; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); } c.fill(); };
  shape(land); c.globalCompositeOperation = "destination-out"; shape(water);
  const px = c.getImageData(0, 0, RW, RH).data, whose = new Uint8Array(RW * RH), P = places.map((p) => unit(p.at)), cos = Array.from({ length: RW }, (_, x) => Math.cos((x / 4 - 180) * RAD)), sin = Array.from({ length: RW }, (_, x) => Math.sin((x / 4 - 180) * RAD));
  for (let y = 0; y < RH; y++) { const lat = (90 - y / 4) * RAD, cl = Math.cos(lat), sl = Math.sin(lat); for (let x = 0; x < RW; x++) { const i = y * RW + x; if (px[i * 4 + 3] < 110) continue; const a = cl * cos[x], b = cl * sin[x]; let best = -2, n = 0; for (let k = 0; k < P.length; k++) { const d = a * P[k][0] + b * P[k][1] + sl * P[k][2]; if (d > best) { best = d; n = k; } } const ragged = NEAR + 3.4 * Math.sin(x * 0.045 + Math.sin(y * 0.06) * 1.7) + 2.4 * Math.sin(y * 0.085 + Math.sin(x * 0.07) * 2); whose[i] = best > Math.cos(ragged * RAD) ? n + 1 : BARE; } }
  return (shared = whose);
}

/** One drawing of the world: from the window to the land and back. `spot` says whether the place can be seen, and takes a height. */
interface Pane { kind: "globe" | "round" | "sheet" | "laid"; box: number[]; cell(x: number, y: number): number; spot(at: number[], high?: number): [number, number, boolean]; shade?(x: number, y: number): number }

export function mountWorld(canvas: HTMLCanvasElement, input: WorldInput): WorldHandle {
  const { way } = input, frame = canvas.parentElement!, c = canvas.getContext("2d")!, off = new AbortController(), { signal } = off, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, whose = share();
  const back = document.createElement("canvas"), b = back.getContext("2d")!, index = (id: string) => places.findIndex((p) => p.id === id);
  let W = 0, H = 0, D = 1, panes: Pane[] = [], raf = 0, was = "", painted = "", lit = new Set<number>(), tour: number[] = [], drawn = 0, ink = "#1d2ad8", bg = "#fff", rgb = [0, 0, 0];
  /** where the globe and the round one are seen from, and how the laid sheet is turned */
  const view = { lon: places[0].at[0], lat: places[0].at[1], to: null as number[] | null, quick: 0.1 }, laid = { yaw: -0.16, tip: 0.96 };
  const cell = (lon: number, lat: number) => clamp(((90 - lat) * 4) | 0, 0, RH - 1) * RW + ((((lon + 180) * 4) | 0) + RW) % RW;
  /** latitude for a height on the sheet, looked up */
  const LAT = Float32Array.from({ length: 1000 }, (_, i) => Math.atan(Math.sinh((up(TOP) - (i / 999) * TALL) * RAD)) / RAD);
  /** all of what is joined: every tour, and a line home for whatever is in none */
  const routes = Object.values(tours).map((t) => t.map(index)), inTour = new Set(routes.flat()), singles = places.map((_, n) => n).filter((n) => n && !inTour.has(n)).map((n) => [0, n]);

  const across = (lon: number) => (((lon - FROM) % 360) + 360) % 360;
  const globe = (cx: number, cy: number, r: number): Pane => ({
    kind: "globe", box: [cx - r, cy - r, cx + r, cy + r],
    cell(x, y) { const u = (x - cx) / r, v = (cy - y) / r, q = u * u + v * v; if (q >= 1) return -1; const z = Math.sqrt(1 - q), s0 = Math.sin(view.lat * RAD), c0 = Math.cos(view.lat * RAD); return cell(view.lon + Math.atan2(u, z * c0 - v * s0) / RAD, Math.asin(clamp(z * s0 + v * c0, -1, 1)) / RAD); },
    spot([lon, lat], high = 0) { const s0 = Math.sin(view.lat * RAD), c0 = Math.cos(view.lat * RAD), s = Math.sin(lat * RAD), q = Math.cos(lat * RAD), l = (lon - view.lon) * RAD, h = 1 + high, x = q * Math.sin(l) * h, y = (c0 * s - s0 * q * Math.cos(l)) * h; return [cx + r * x, cy - r * y, s0 * s + c0 * q * Math.cos(l) > 0 || x * x + y * y > 1]; },
    // rounded: the land thins out towards the edge
    shade(x, y) { const u = (x - cx) / r, v = (cy - y) / r; return 0.35 + 0.75 * Math.sqrt(Math.max(0, 1 - u * u - v * v)); },
  });
  const round = (cx: number, cy: number, r: number): Pane => ({
    kind: "round", box: [cx - r, cy - r, cx + r, cy + r],
    cell(x, y) { const dx = (x - cx) / r, dy = (cy - y) / r, q = Math.hypot(dx, dy); if (q >= 1) return -1; if (q < 1e-4) return cell(view.lon, view.lat); const a = q * Math.PI, sc = Math.sin(a), cc = Math.cos(a), s0 = Math.sin(view.lat * RAD), c0 = Math.cos(view.lat * RAD); return cell(view.lon + Math.atan2(dx * sc, q * c0 * cc - dy * s0 * sc) / RAD, Math.asin(clamp(cc * s0 + (dy * sc * c0) / q, -1, 1)) / RAD); },
    spot([lon, lat]) { const s0 = Math.sin(view.lat * RAD), c0 = Math.cos(view.lat * RAD), s = Math.sin(lat * RAD), q = Math.cos(lat * RAD), l = (lon - view.lon) * RAD, a = Math.acos(clamp(s0 * s + c0 * q * Math.cos(l), -1, 1)), z = a < 1e-4 ? 1 : a / Math.sin(a); return [cx + (r / Math.PI) * z * q * Math.sin(l), cy - (r / Math.PI) * z * (c0 * s - s0 * q * Math.cos(l)), true]; },
  });
  const sheet = (x0: number, y0: number, w: number): Pane => {
    const k = w / 360, h = TALL * k;
    return { kind: "sheet", box: [x0, y0, x0 + w, y0 + h], cell: (x, y) => (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h ? -1 : cell(FROM + (x - x0) / k, LAT[(((y - y0) / h) * 999) | 0])), spot: ([lon, lat]) => [x0 + across(lon) * k, y0 + (up(TOP) - up(lat)) * k, true] };
  };
  /** The sheet lying down, seen from above one of its long sides. Heights are in degrees of the sheet. */
  const FAR = 620;
  const lie = (cx: number, cy: number, k: number): Pane => {
    const at = (u: number, v: number, h: number) => { const ca = Math.cos(laid.yaw), sa = Math.sin(laid.yaw), X = u * ca - v * sa, Y = u * sa + v * ca, z = FAR / (FAR - Y * Math.sin(laid.tip) - h * Math.cos(laid.tip)); return [cx + X * z * k, cy + (Y * Math.cos(laid.tip) - h * Math.sin(laid.tip)) * z * k]; };
    return {
      kind: "laid", box: [0, 0, W, H],
      cell(x, y) { const X = (x - cx) / k, Y = (y - cy) / k, st = Math.sin(laid.tip), Q = (Y * FAR) / (Math.cos(laid.tip) * FAR + Y * st), P = (X * (FAR - Q * st)) / FAR, ca = Math.cos(laid.yaw), sa = Math.sin(laid.yaw), u = P * ca + Q * sa + 180, v = -P * sa + Q * ca + TALL / 2; return u < 0 || v < 0 || u >= 360 || v >= TALL ? -1 : cell(FROM + u, LAT[((v / TALL) * 999) | 0]); },
      spot([lon, lat], high = 0) { const [x, y] = at(across(lon) - 180, up(TOP) - up(lat) - TALL / 2, high); return [x, y, true]; },
    };
  };

  /* ---------- the land ---------- */
  let pixels: ImageData | null = null;
  function ground() {
    const now = [view.lon, view.lat, laid.yaw, laid.tip, [...lit].join(), ink, W, H].join(); if (now === painted) return; painted = now;
    const px = 2, w = Math.ceil(W / px), h = Math.ceil(H / px); if (back.width !== w || back.height !== h) { back.width = w; back.height = h; pixels = null; }
    pixels ??= b.createImageData(w, h); const d = pixels.data, any = lit.size > 0; new Uint32Array(d.buffer).fill(0);
    for (const p of panes) {
      const x0 = Math.max(0, (p.box[0] / px) | 0), x1 = Math.min(w, Math.ceil(p.box[2] / px)), y0 = Math.max(0, (p.box[1] / px) | 0), y1 = Math.min(h, Math.ceil(p.box[3] / px));
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const q = p.cell(x * px + 1, y * px + 1); if (q < 0) continue; const n = whose[q]; if (!n) continue;
        const grain = (52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1)) % 1, tone = (n === BARE ? 0.27 : lit.has(n - 1) ? 1.4 : any ? 0.36 : 0.5) * (p.shade ? p.shade(x * px + 1, y * px + 1) : 1);
        if (tone > grain) { const i = (y * w + x) * 4; d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; }
      }
    }
    b.putImageData(pixels, 0, 0);
  }
  /** The outline of each drawing, and enough lines on it to show how it bends. */
  function edges(p: Pane) {
    c.strokeStyle = ink; c.lineWidth = 0.7;
    const path = (pts: number[][]) => { let on = false; c.beginPath(); for (const q of pts) { const [x, y, seen] = p.spot(q); if (seen) { if (on) c.lineTo(x, y); else c.moveTo(x, y); } on = seen; } c.stroke(); };
    if (p.kind === "globe" || p.kind === "round") { const r = (p.box[2] - p.box[0]) / 2; c.globalAlpha = 0.6; c.beginPath(); c.arc(p.box[0] + r, p.box[1] + r, r, 0, 6.2832); c.stroke(); }
    if (p.kind === "globe") { c.globalAlpha = 0.16; for (let lon = 0; lon < 360; lon += 30) path(Array.from({ length: 41 }, (_, i) => [lon, -80 + i * 4])); for (let lat = -60; lat <= 60; lat += 30) path(Array.from({ length: 73 }, (_, i) => [i * 5, lat])); }
    if (p.kind === "sheet" || p.kind === "laid") {
      const e = 0.001, W0 = FROM + e, E0 = FROM + 360 - e; c.globalAlpha = 0.6; path([[W0, TOP], [E0, TOP], [E0, FOOT], [W0, FOOT], [W0, TOP]]);
      c.globalAlpha = 0.16; for (let lon = 0; lon < 360; lon += 30) path([[lon, TOP], [lon, FOOT]]); for (let lat = -30; lat <= 60; lat += 30) path([[W0, lat], [E0, lat]]);
    }
    c.globalAlpha = 1;
  }

  /* ---------- what is joined ---------- */
  const N = 36;
  /** Points along the way from one place to another. */
  function way2(p: Pane, i: number, j: number): [number, number, boolean][] {
    const a = places[i].at, e = places[j].at;
    if (p.kind === "globe" || p.kind === "round") { const { g, at } = between(a, e), high = p.kind === "globe" ? 0.02 + g * 0.06 : 0; return Array.from({ length: N + 1 }, (_, t) => p.spot(at(t / N), high * Math.sin((t / N) * Math.PI))); }
    if (p.kind === "laid") { const x0 = across(a[0]), x1 = across(e[0]), y0 = up(a[1]), y1 = up(e[1]), far = Math.hypot(x1 - x0, y1 - y0), high = Math.min(100, 6 + far * 0.42); return Array.from({ length: N + 1 }, (_, t) => { const f = t / N, y = y0 + (y1 - y0) * f; return p.spot([FROM + x0 + (x1 - x0) * f, Math.atan(Math.sinh(y * RAD)) / RAD], high * 4 * f * (1 - f)); }); }
    const [ax, ay] = p.spot(a), [bx, by] = p.spot(e), mx = (ax + bx) / 2 - (by - ay) * 0.14, my = (ay + by) / 2 - Math.hypot(bx - ax, by - ay) * 0.2; return Array.from({ length: N + 1 }, (_, t) => { const f = t / N; return [(1 - f) ** 2 * ax + 2 * f * (1 - f) * mx + f * f * bx, (1 - f) ** 2 * ay + 2 * f * (1 - f) * my + f * f * by, true]; });
  }
  function trace(pts: [number, number, boolean][], width: number, alpha: number, under = false) {
    const jump = way === 2 ? 160 : 1e4;
    for (const [colour, wide, a] of under ? ([[bg, width + 3, 1], [ink, width, alpha]] as const) : ([[ink, width, alpha]] as const)) { c.strokeStyle = colour; c.lineWidth = wide; c.globalAlpha = a; c.lineJoin = c.lineCap = "round"; c.beginPath(); pts.forEach((q, i) => { const o = pts[i - 1]; if (o && o[2] && q[2] && Math.hypot(q[0] - o[0], q[1] - o[1]) < jump) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke(); }
    c.globalAlpha = 1;
  }
  function joins(p: Pane) {
    const any = lit.size > 0, faint = tour.length ? 0.1 : any ? 0.22 : 0.5;
    for (const t of routes) for (let i = 1; i < t.length; i++) { const on = !tour.length && any && (lit.has(t[i]) || lit.has(t[i - 1])); trace(way2(p, t[i - 1], t[i]), on ? 1.5 : 0.8, on ? 1 : faint); }
    for (const [a, e] of singles) { const on = !tour.length && lit.has(e); trace(way2(p, a, e), on ? 1.5 : 0.8, on ? 1 : faint); }
    if (tour.length > 1) { const all = tour.slice(1).flatMap((n, i) => way2(p, tour[i], n)); trace(all.slice(0, Math.ceil(all.length * drawn)), 1.8, 1, true); }
    c.fillStyle = ink; places.forEach((q, n) => { const [x, y, seen] = p.spot(q.at), on = lit.has(n), z = on ? 3.5 : 2.5; if (!seen) return; c.fillStyle = bg; c.fillRect(x - z - 1, y - z - 1, z * 2 + 2, z * 2 + 2); c.fillStyle = ink; c.globalAlpha = any && !on ? 0.5 : 1; c.fillRect(x - z, y - z, z * 2, z * 2); c.globalAlpha = 1; });
  }
  /** The same place on the globe and on the sheet. */
  function pairs() {
    if (panes.length < 2 || !lit.size) return; const [g, s] = panes, few = lit.size < 3 || tour.length > 0;
    // on a tour, only the city it has got to
    for (const n of tour.length ? [tour[Math.round(drawn * (tour.length - 1))]] : lit) { const [x, y, seen] = g.spot(places[n].at), [X, Y] = s.spot(places[n].at); if (!seen) continue; const m = Math.max(40, (X - x) * 0.45); c.strokeStyle = ink; c.lineWidth = few ? 1.3 : 0.7; c.globalAlpha = few ? 1 : 0.5; c.beginPath(); c.moveTo(x, y); if (W < 700) c.lineTo(X, Y); else c.bezierCurveTo(x + m, y, X - m * 0.4, Y - 60, X, Y); c.stroke(); } c.globalAlpha = 1;
  }

  /* ---------- names ---------- */
  let boxes: { n: number; x: number; y: number; w: number; h: number }[] = [];
  const tagY = places.map(() => NaN);
  /** Seen from one place, every other is named at the side, in the order they come, on a line of its own. */
  function sides(p: Pane) {
    c.font = `13px ${FACE}`; c.textBaseline = "middle"; const cx = (p.box[0] + p.box[2]) / 2, at = places.map((q) => p.spot(q.at)), half = [places.map((_, n) => n).filter((n) => at[n][0] < cx), places.map((_, n) => n).filter((n) => at[n][0] >= cx)];
    // neither side much longer than the other
    for (const [a, o, sign] of [[half[0], half[1], -1], [half[1], half[0], 1]] as const) { a.sort((q, z) => sign * (at[z][0] - at[q][0])); while (a.length > 20) o.push(a.pop()!); }
    let moving = false; boxes = [];
    half.forEach((list, right) => {
      list.sort((a, e) => at[a][1] - at[e][1]); const step = Math.min(34, (H - 40) / list.length), top = H / 2 - ((list.length - 1) * step) / 2;
      list.forEach((n, i) => {
        const want = top + i * step; if (Number.isNaN(tagY[n]) || calm) tagY[n] = want; else if (Math.abs(want - tagY[n]) > 0.4) { tagY[n] += (want - tagY[n]) * 0.16; moving = true; } else tagY[n] = want;
        const on = lit.has(n), any = lit.size > 0, name = places[n].name.toLowerCase(), w = c.measureText(name).width, x = right ? W - w - 6 : 6, y = tagY[n], [px, py] = at[n], edge = right ? x - 7 : x + w + 7;
        c.strokeStyle = c.fillStyle = ink; c.lineWidth = on ? 1 : 0.6; c.globalAlpha = on ? 0.9 : any ? 0.07 : 0.24; c.beginPath(); c.moveTo(edge, y); c.bezierCurveTo((edge + px) / 2, y, (edge + px) / 2, py, px, py); c.stroke();
        c.globalAlpha = on || !any ? 1 : 0.45; if (on) { c.fillRect(x - 4, y - 9, w + 8, 18); c.fillStyle = bg; } c.fillText(name, x, y + 0.5); c.globalAlpha = 1; boxes.push({ n, x: x - 6, y: y - step / 2, w: w + 12, h: step });
      });
    });
    return moving;
  }
  /** Otherwise only what is lit is named, beside where it is; on a phone, one city of a tour at a time. */
  function names(p: Pane) {
    boxes = []; if (!lit.size) return; const size = W < 700 ? 12 : 13; c.font = `${size}px ${FACE}`; c.textBaseline = "middle"; const put: number[][] = [], some = W < 700 && tour.length ? [tour[Math.round(drawn * (tour.length - 1))]] : [...lit], list = some.map((n) => ({ n, at: p.spot(places[n].at), w: c.measureText(places[n].name.toLowerCase()).width })).sort((a, e) => a.at[1] - e.at[1]);
    for (const { n, at: [x, y], w } of list) {
      let best: number[] | null = null, least = Infinity;
      for (const r of [11, 22, 38, 58, 82, 110]) for (let a = 0; a < 16; a++) { const t = (a / 16) * 6.283, X = x + Math.cos(t) * r + (Math.cos(t) > 0.3 ? 0 : Math.cos(t) < -0.3 ? -w : -w / 2), Y = y + Math.sin(t) * r, hit = put.filter((q) => X < q[0] + q[2] + 9 && X + w > q[0] - 9 && Math.abs(Y - q[1]) < size + 6).length, out = X < 6 || X + w > W - 6 || Y < 12 || Y > H - 12 ? 1 : 0, cost = hit * 40 + out * 60 + r * 0.12 + (Math.cos(t) > 0.9 ? 0 : 1) + (p.kind === "laid" && Math.sin(t) < 0 ? 2 : 0); if (cost < least) { least = cost; best = [X, Y, w, r]; } }
      put.push(best!); c.strokeStyle = ink; c.lineWidth = 1;
      if (best![3] > 12) { c.beginPath(); c.moveTo(x, y); c.lineTo(clamp(x, best![0], best![0] + w), best![1]); c.stroke(); }
      c.fillStyle = bg; c.fillRect(best![0] - 6, best![1] - size * 0.8 - 1, w + 12, size * 1.6 + 2); c.fillStyle = ink; c.fillRect(best![0] - 5, best![1] - size * 0.8, w + 10, size * 1.6); c.fillStyle = bg; c.fillText(places[n].name.toLowerCase(), best![0], best![1] + 0.5);
      boxes.push({ n, x: best![0] - 5, y: best![1] - 10, w: w + 10, h: 20 });
    }
  }

  /* ---------- drawing ---------- */
  function draw() {
    raf = 0; if (!W || !panes.length) return; let more = false;
    if (tour.length > 1 && drawn < 1) {
      drawn = calm ? 1 : Math.min(1, drawn + 0.03 / tour.length + 0.0024); more = true;
      // the globe goes along
      if (way !== 2 && !grab) { const x = drawn * (tour.length - 1), i = Math.min(tour.length - 2, x | 0); view.to = between(places[tour[i]].at, places[tour[i + 1]].at).at(x - i); view.quick = 0.12; }
    }
    if (view.to) { const { g, at } = between([view.lon, view.lat], view.to), [lon, lat] = calm || g < 0.004 ? view.to : at(view.quick); view.lon = lon; view.lat = lat; if (calm || g < 0.004) view.to = null; more = true; }
    ground(); c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; c.drawImage(back, 0, 0, back.width * 2, back.height * 2);
    for (const p of panes) { edges(p); joins(p); } pairs();
    const last = panes[panes.length - 1]; if (last.kind === "round" && W >= 700) { if (sides(last)) more = true; } else names(last);
    if (more) go();
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(draw); };

  /* ---------- pointing and turning ---------- */
  function nearest(x: number, y: number): number {
    const t = boxes.find((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h); if (t) return t.n;
    let n = -1, least = 20; for (const p of panes) places.forEach((q, i) => { const [a, e, seen] = p.spot(q.at), g = Math.hypot(a - x, e - y); if (seen && g < least) { least = g; n = i; } });
    if (n < 0) for (const p of panes) { if (x < p.box[0] || x > p.box[2] || y < p.box[1] || y > p.box[3]) continue; const q = p.cell(x, y); if (q >= 0 && whose[q] && whose[q] !== BARE) return whose[q] - 1; } return n;
  }
  let pointed = -1, grab: { x: number; y: number; lon: number; lat: number; yaw: number; tip: number; pane: Pane; on: boolean } | null = null, dragged = false;
  const where = (e: MouseEvent) => { const q = canvas.getBoundingClientRect(); return [e.clientX - q.x, e.clientY - q.y]; };
  canvas.addEventListener("pointerdown", (e) => { const [x, y] = where(e), pane = panes.find((p) => p.kind !== "sheet" && x > p.box[0] && x < p.box[2] && y > p.box[1] && y < p.box[3]); dragged = false; if (pane && e.button === 0) grab = { x, y, lon: view.lon, lat: view.lat, yaw: laid.yaw, tip: laid.tip, pane, on: false }; }, { signal });
  const drop = () => { dragged = !!grab?.on; grab = null; canvas.style.cursor = ""; }; canvas.addEventListener("pointerup", drop, { signal }); canvas.addEventListener("pointercancel", drop, { signal });
  canvas.addEventListener("pointermove", (e) => {
    const [x, y] = where(e);
    if (grab) {
      const dx = x - grab.x, dy = y - grab.y; if (!grab.on && Math.hypot(dx, dy) > 4) { grab.on = true; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; } if (!grab.on) return;
      if (grab.pane.kind === "laid") { laid.yaw = clamp(grab.yaw - dx * 0.0035, -0.9, 0.9); laid.tip = clamp(grab.tip + dy * -0.003, 0.35, 1.25); } else { const r = ((grab.pane.box[2] - grab.pane.box[0]) / 2) * (grab.pane.kind === "round" ? 0.32 : 1); view.to = null; view.lon = spin(grab.lon - dx / r / RAD); view.lat = clamp(grab.lat + dy / r / RAD, -80, 80); } return go();
    }
    if (e.pointerType !== "mouse") return; const n = nearest(x, y); canvas.style.cursor = n < 0 ? (panes.some((p) => p.kind !== "sheet" && x > p.box[0] && x < p.box[2] && y > p.box[1] && y < p.box[3]) ? "grab" : "") : "pointer"; if (n !== pointed) { pointed = n; input.over(n < 0 ? null : places[n].id); }
  }, { signal });
  canvas.addEventListener("pointerleave", () => { if (grab) return; pointed = -1; input.over(null); go(); }, { signal });
  canvas.addEventListener("click", (e) => { if (dragged) { dragged = false; return; } const [x, y] = where(e), n = nearest(x, y); input.pick(n < 0 ? null : places[n].id); }, { signal });

  function size() {
    const w = frame.clientWidth, phone = w < 700; let h = frame.clientHeight; const now = `${w}x${phone ? "" : h}`; if (w < 50 || now === was) return; was = now; const flat = TALL / 360;
    if (phone) { h = way === 2 ? w : Math.round(way === 1 ? w * 0.94 + w * flat + 14 : w * 0.8); frame.style.height = `${h}px`; } else frame.style.height = "";
    W = w; H = h; D = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); canvas.style.width = W + "px"; canvas.style.height = H + "px";
    if (way === 1) {
      if (phone) panes = [globe(W / 2, W * 0.45 + 6, W * 0.45), sheet(8, W * 0.94 + 6, W - 16)];
      else { const r = Math.min(H * 0.3, W * 0.21), s = Math.min(W * 0.61, (H * 0.58) / flat); panes = [globe(r * 1.1 + 10, r * 1.13 + 12, r), sheet(W - s - 4, H - s * flat - 14, s)]; }
    } else if (way === 2) panes = [round(W / 2, H / 2, Math.min(H / 2 - 10, phone ? W / 2 - 8 : W / 2 - 190))];
    else panes = [lie(W / 2, H * 0.58, Math.min(W / 446, H / 268))];
    painted = ""; go();
  }
  const colour = () => { ink = getComputedStyle(canvas).color; bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#fff"; rgb = ink.match(/\d+/g)!.map(Number); painted = ""; go(); };
  let rz: ReturnType<typeof setTimeout> | undefined;
  const sized = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(size, was ? 160 : 0); }); sized.observe(frame);
  const theme = new MutationObserver(colour); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  colour();

  return {
    light(ids, t) {
      lit = new Set(ids.map(index).filter((n) => n >= 0)); const next = t && tours[t] ? tours[t].map(index) : []; if (next.join() !== tour.join()) { tour = next; drawn = 0; }
      // the globe turns to what is pointed at, unless it was found on the globe itself
      if (way === 1 && lit.size && !tour.length && pointed < 0) { view.to = [...places[[...lit][0]].at]; view.quick = 0.16; } go();
    },
    centre(id) { if (way === 3 || (way === 1 && !id)) return; view.to = [...places[Math.max(0, index(id ?? HOME))].at]; view.quick = 0.1; go(); },
    stop() { off.abort(); sized.disconnect(); theme.disconnect(); clearTimeout(rz); cancelAnimationFrame(raf); frame.style.height = ""; },
  };
}
