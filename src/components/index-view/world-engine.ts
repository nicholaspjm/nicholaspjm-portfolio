/**
 * Draws the world (world-map.tsx): where the work has been, and what joins one
 * place to another. A tour is a line from city to city in the order it went;
 * anything shown once is joined to where it was made. Two ways to see it:
 *
 * 1 both: a globe with a flat sheet under it. A place on one is joined to
 *   itself on the other, and the globe turns to follow a tour as it is drawn.
 * 2 round: the whole world seen from one place, every other at its true
 *   distance and direction. Pressing one rolls the world over to it.
 * 3 globe: the globe on its own, larger.
 *
 * In a wide window the names stand in two columns, one at each side.
 *
 * The globe and the round one can be turned by dragging. Left alone, the globe
 * turns by itself, always at the same slow speed, while the tours are drawn on
 * it one after another. Where the work is being made now goes on and off.
 */
import { land, places, tours, water, whereNow } from "@/content/world";

export interface WorldInput { way: number; /** the place it is turned to when it appears */ from?: string | null; pick(id: string | null): void; over(id: string | null): void; /** on a phone, where the place that is open is on the globe, each time it moves */ beside?(x: number, y: number, seen: boolean): void }
export interface WorldHandle { light(ids: string[], tour: string | null, alone?: boolean): void; centre(id: string | null): void; stop(): void }

/** A phone, either way up. The same is in globals.css, for what is round the map. */
export const PHONE = "(max-width: 699px), (max-width: 960px) and (max-height: 500px)";
const RW = 1440, RH = 720, RAD = Math.PI / 180, FACE = "Arial, Helvetica, sans-serif", HOME = places[0].id;
/** Land that is near nothing, and how near is near, in degrees. */
const BARE = 255, NEAR = 15;
/** The sheet: its top and bottom edge, and the longitude it is cut along. */
const TOP = 76, FOOT = -56, FROM = -25;
const up = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)) / RAD;
const TALL = up(TOP) - up(FOOT);
const unit = ([lon, lat]: number[]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const back2 = (z: number[]) => [Math.atan2(z[1], z[0]) / RAD, Math.asin(Math.max(-1, Math.min(1, z[2]))) / RAD];
/** Degrees a second: turning by itself, drawing a tour, drawing one while it turns by itself. The latitude it settles at. */
const TURN = 5, ALONG = 62, IDLE = 48, LEAN = 6;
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
interface Pane { kind: "globe" | "round" | "sheet"; box: number[]; cell(x: number, y: number): number; spot(at: number[], high?: number): [number, number, boolean]; shade?(x: number, y: number): number }

export function mountWorld(canvas: HTMLCanvasElement, input: WorldInput): WorldHandle {
  const { way } = input, frame = canvas.parentElement!, c = canvas.getContext("2d")!, off = new AbortController(), { signal } = off, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, whose = share();
  const back = document.createElement("canvas"), b = back.getContext("2d")!, index = (id: string) => places.findIndex((p) => p.id === id);
  let W = 0, H = 0, D = 1, phone = false, panes: Pane[] = [], raf = 0, was = "", painted = "", gone = 0, lit = new Set<number>(), tour: number[] = [], drawn = 0, turned = -1e9, grab: { x: number; y: number; lon: number; lat: number; pane: Pane; on: boolean } | null = null, ink = "#1d2ad8", bg = "#fff", rgb = [0, 0, 0];
  /** where the globe and the round one are seen from */
  const [lon0, lat0] = (places.find((p) => p.id === input.from) ?? places[0]).at, view = { lon: lon0, lat: lat0, to: null as number[] | null, quick: 0.1 };
  let open = -1; // the place whose work is showing
  let alone = false, clock = 0, speed = 0, blink = 0, trail = 0, ends: number[] = [];
  const cell = (lon: number, lat: number) => clamp(((90 - lat) * 4) | 0, 0, RH - 1) * RW + ((((lon + 180) * 4) | 0) + RW) % RW;
  /** latitude for a height on the sheet, looked up */
  const LAT = Float32Array.from({ length: 1000 }, (_, i) => Math.atan(Math.sinh((up(TOP) - (i / 999) * TALL) * RAD)) / RAD);
  /** all of what is joined: every tour, and a line home for whatever is in none */
  const routes = Object.values(tours).map((t) => t.map(index)), inTour = new Set(routes.flat()), singles = places.map((_, n) => n).filter((n) => n && !inTour.has(n)).map((n) => [0, n]);

  const HERE = index(whereNow().place);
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

  /* ---------- the land ---------- */
  let pixels: ImageData | null = null, seenFrom = "";
  function ground() {
    const now = [[...lit].join(), ink, W, H].join(), all = now !== painted; painted = now;
    const px = 2, w = Math.ceil(W / px), h = Math.ceil(H / px); if (back.width !== w || back.height !== h) { back.width = w; back.height = h; pixels = null; }
    pixels ??= b.createImageData(w, h); const d = pixels.data, any = lit.size > 0, dots = new Uint32Array(d.buffer); if (all) dots.fill(0); const eye = `${view.lon},${view.lat}`; if (!all && eye === seenFrom) return; seenFrom = eye;
    for (const p of panes) {
      if (!all && p.kind === "sheet") continue;
      const x0 = Math.max(0, (p.box[0] / px) | 0), x1 = Math.min(w, Math.ceil(p.box[2] / px)), y0 = Math.max(0, (p.box[1] / px) | 0), y1 = Math.min(h, Math.ceil(p.box[3] / px));
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const q = p.cell(x * px + 1, y * px + 1); if (q < 0) continue; const n = whose[q]; if (!all) dots[y * w + x] = 0; if (!n) continue;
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
    if (p.kind === "sheet") {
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
    c.fillStyle = ink; places.forEach((q, n) => { const [x, y, seen] = p.spot(q.at), on = lit.has(n), z = on ? 3.5 : 2.5; if (!seen) return; c.fillStyle = bg; c.fillRect(x - z - 1, y - z - 1, z * 2 + 2, z * 2 + 2); c.fillStyle = ink; c.globalAlpha = any && !on && n !== HERE ? 0.5 : 1; c.fillRect(x - z, y - z, z * 2, z * 2); if (n === HERE && (calm || !(blink & 1))) { c.strokeStyle = ink; c.lineWidth = 1.2; c.strokeRect(x - 7, y - 7, 14, 14); } c.globalAlpha = 1; });
  }
  /** The same place on the globe and on the sheet. */
  function pairs() {
    if (panes.length < 2 || !lit.size) return; const [g, s] = panes, few = lit.size < 3 || tour.length > 0;
    // on a tour, only the city it has got to
    for (const n of tour.length ? [tour[Math.round(drawn * (tour.length - 1))]] : lit) { const [x, y, seen] = g.spot(places[n].at), [X, Y] = s.spot(places[n].at); if (!seen) continue; const m = Math.max(30, (Y - y) * 0.4); c.strokeStyle = ink; c.lineWidth = few ? 1.3 : 0.7; c.globalAlpha = few ? 1 : 0.5; c.beginPath(); c.moveTo(x, y); if (phone) c.lineTo(X, Y); else c.bezierCurveTo(x, y + m, X, Y - m, X, Y); c.stroke(); } c.globalAlpha = 1;
  }

  /* ---------- names ---------- */
  let boxes: { n: number; x: number; y: number; w: number; h: number }[] = [];
  const tagY = places.map(() => NaN);
  /** Seen from one place, every other is named at the side, in the order they come, on a line of its own. */
  function sides(p: Pane) {
    c.font = `13px ${FACE}`; c.textBaseline = "middle"; const cx = (p.box[0] + p.box[2]) / 2, at = places.map((q) => p.spot(q.at)), turns = p.kind === "globe", west = (n: number) => /Europe|Americas/.test(places[n].area);
    // a globe turns too far for its names to follow, so there each has a side and a place in it for good
    const half = [0, 1].map((side) => places.map((_, n) => n).filter((n) => Number(turns ? !west(n) : at[n][0] >= cx) === side));
    // neither side much longer than the other
    if (!turns) for (const [a, o, sign] of [[half[0], half[1], -1], [half[1], half[0], 1]] as const) { a.sort((q, z) => sign * (at[z][0] - at[q][0])); while (a.length > 20) o.push(a.pop()!); }
    let moving = false; boxes = [];
    half.forEach((list, right) => {
      list.sort((a, e) => (turns ? places[e].at[1] - places[a].at[1] : at[a][1] - at[e][1])); const step = Math.min(34, (H - 40) / list.length), top = H / 2 - ((list.length - 1) * step) / 2;
      list.forEach((n, i) => {
        const want = top + i * step; if (Number.isNaN(tagY[n]) || calm) tagY[n] = want; else if (Math.abs(want - tagY[n]) > 0.4) { tagY[n] += (want - tagY[n]) * 0.16; moving = true; } else tagY[n] = want;
        const on = lit.has(n), any = lit.size > 0, name = places[n].name.toLowerCase(), w = c.measureText(name).width, x = right ? W - w - 6 : 6, y = tagY[n], [px, py] = at[n], edge = right ? x - 7 : x + w + 7;
        c.strokeStyle = c.fillStyle = ink; c.lineWidth = on ? 1 : 0.6; c.globalAlpha = on ? 0.9 : any ? 0.07 : 0.24; // nor does a line cross the globe to reach the far side of it
        if (turns) c.globalAlpha *= clamp(1.5 - ((right ? cx - px : px - cx) / (cx - p.box[0])) * 2.5, 0, 1);
        if (at[n][2]) { c.beginPath(); c.moveTo(edge, y); c.bezierCurveTo((edge + px) / 2, y, (edge + px) / 2, py, px, py); c.stroke(); }
        c.globalAlpha = on || !any ? 1 : 0.45; if (on) { c.fillRect(x - 4, y - 9, w + 8, 18); c.fillStyle = bg; } c.fillText(name, x, y + 0.5); c.globalAlpha = 1; boxes.push({ n, x: x - 6, y: y - step / 2, w: w + 12, h: step });
      });
    });
    return moving;
  }
  /** Otherwise only what is lit is named, beside where it is; on a phone, one city of a tour at a time. */
  function names(p: Pane) {
    boxes = []; if (!lit.size) return; const size = phone ? 12 : 13; c.font = `${size}px ${FACE}`; c.textBaseline = "middle"; const put: number[][] = [], some = phone && tour.length ? [tour[Math.round(drawn * (tour.length - 1))]] : [...lit], list = some.map((n) => ({ n, at: p.spot(places[n].at), w: c.measureText(places[n].name.toLowerCase()).width })).sort((a, e) => a.at[1] - e.at[1]);
    for (const { n, at: [x, y], w } of list) {
      let best: number[] | null = null, least = Infinity;
      for (const r of [11, 22, 38, 58, 82, 110]) for (let a = 0; a < 16; a++) { const t = (a / 16) * 6.283, X = x + Math.cos(t) * r + (Math.cos(t) > 0.3 ? 0 : Math.cos(t) < -0.3 ? -w : -w / 2), Y = y + Math.sin(t) * r, hit = put.filter((q) => X < q[0] + q[2] + 9 && X + w > q[0] - 9 && Math.abs(Y - q[1]) < size + 6).length, out = X < 6 || X + w > W - 6 || Y < 12 || Y > H - 12 ? 1 : 0, cost = hit * 40 + out * 60 + r * 0.12 + (Math.cos(t) > 0.9 ? 0 : 1); if (cost < least) { least = cost; best = [X, Y, w, r]; } }
      put.push(best!); c.strokeStyle = ink; c.lineWidth = 1;
      if (best![3] > 12) { c.beginPath(); c.moveTo(x, y); c.lineTo(clamp(x, best![0], best![0] + w), best![1]); c.stroke(); }
      c.fillStyle = bg; c.fillRect(best![0] - 6, best![1] - size * 0.8 - 1, w + 12, size * 1.6 + 2); c.fillStyle = ink; c.fillRect(best![0] - 5, best![1] - size * 0.8, w + 10, size * 1.6); c.fillStyle = bg; c.fillText(places[n].name.toLowerCase(), best![0], best![1] + 0.5);
      boxes.push({ n, x: best![0] - 5, y: best![1] - 10, w: w + 10, h: 20 });
    }
  }

  /* ---------- drawing ---------- */
  /** How far along a tour each city is, as a share of all the ground it covers: a long way takes longer than a short one. */
  function measure() { let sum = 0; ends = tour.map((n, i) => (sum += i ? between(places[tour[i - 1]].at, places[n].at).g / RAD + 4 : 0)); trail = sum; }
  function draw(t: number) {
    raf = 0; if (!W || !panes.length) return; let more = false; const dt = clock ? Math.min(0.05, (t - clock) / 1000) : 0.016, mine = grab || performance.now() - turned < 5000; clock = t;
    if (tour.length > 1 && gone < trail) {
      gone = calm ? trail : Math.min(trail, gone + dt * (alone ? IDLE : ALONG)); more = true;
      const i = Math.max(1, ends.findIndex((x) => x >= gone)), part = (gone - ends[i - 1]) / (ends[i] - ends[i - 1]); drawn = (i - 1 + part) / (tour.length - 1);
      // asked for, the globe goes along with it, unless it was turned by hand a moment ago
      if (way !== 2 && !alone && !mine) { view.to = between(places[tour[i - 1]].at, places[tour[i]].at).at(part); view.quick = 0.05; }
    }
    // by itself it gathers speed, and loses it again, instead of starting and stopping
    const free = alone && way !== 2 && !phone && !calm && !mine && !view.to; speed += ((free ? TURN : 0) - speed) * Math.min(1, dt * 1.6); if (free || speed > 0.05) { more = true; if (!mine && !view.to) { view.lon = spin(view.lon - speed * dt); view.lat += (LEAN - view.lat) * Math.min(1, dt * 0.35); } }
    if (view.to) {
      const { g, at } = between([view.lon, view.lat], view.to), far = g / RAD, near = calm || far < 0.25;
      // no faster than can be followed
      const [lon, lat] = near ? view.to : at(Math.min(1 - Math.pow(1 - view.quick, dt * 60), (150 * dt) / far)); view.lon = lon; view.lat = lat; if (near) view.to = null; more = true;
    }
    ground(); c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false; c.drawImage(back, 0, 0, back.width * 2, back.height * 2);
    for (const p of panes) { edges(p); joins(p); } pairs();
    const last = panes[panes.length - 1]; if (!phone) { if (sides(last)) more = true; } else {
      // on a phone the name goes on the globe, clear of the panel, unless the place has been turned out of sight
      const n = tour.length ? tour[Math.round(drawn * (tour.length - 1))] : [...lit][0], [x, y, seen] = open < 0 ? [0, 0, false] : panes[0].spot(places[open].at);
      if (open >= 0) input.beside?.(x, y, seen);
      // the panel beside it says its name already
      if (seen && n === open) boxes = []; else names(n !== undefined && panes[0].spot(places[n].at)[2] ? panes[0] : last);
    }
    if (more) go(); else clock = 0;
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(draw); };

  /* ---------- pointing and turning ---------- */
  function nearest(x: number, y: number): number {
    const t = boxes.find((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h); if (t) return t.n;
    let n = -1, least = phone ? 26 : 20; for (const p of panes) places.forEach((q, i) => { const [a, e, seen] = p.spot(q.at), g = Math.hypot(a - x, e - y); if (seen && g < least) { least = g; n = i; } });
    if (n < 0) for (const p of panes) { if (x < p.box[0] || x > p.box[2] || y < p.box[1] || y > p.box[3]) continue; const q = p.cell(x, y); if (q >= 0 && whose[q] && whose[q] !== BARE) return whose[q] - 1; } return n;
  }
  let pointed = -1, dragged = false;
  const where = (e: MouseEvent) => { const q = canvas.getBoundingClientRect(); return [e.clientX - q.x, e.clientY - q.y]; };
  canvas.addEventListener("pointerdown", (e) => { const [x, y] = where(e), pane = panes.find((p) => p.kind !== "sheet" && x > p.box[0] && x < p.box[2] && y > p.box[1] && y < p.box[3]); dragged = false; if (pane && e.button === 0) grab = { x, y, lon: view.lon, lat: view.lat, pane, on: false }; }, { signal });
  const drop = () => { dragged = !!grab?.on; grab = null; canvas.style.cursor = ""; }; canvas.addEventListener("pointerup", drop, { signal }); canvas.addEventListener("pointercancel", drop, { signal });
  canvas.addEventListener("pointermove", (e) => {
    const [x, y] = where(e);
    if (grab) {
      const dx = x - grab.x, dy = y - grab.y; if (!grab.on && Math.hypot(dx, dy) > 4) { grab.on = true; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; } if (!grab.on) return;
      const r = ((grab.pane.box[2] - grab.pane.box[0]) / 2) * (grab.pane.kind === "round" ? 0.32 : 1); view.to = null; turned = performance.now(); view.lon = spin(grab.lon - dx / r / RAD); view.lat = clamp(grab.lat + dy / r / RAD, -80, 80); return go();
    }
    if (e.pointerType !== "mouse") return; const n = nearest(x, y); canvas.style.cursor = n < 0 ? (panes.some((p) => p.kind !== "sheet" && x > p.box[0] && x < p.box[2] && y > p.box[1] && y < p.box[3]) ? "grab" : "") : "pointer"; if (n !== pointed) { pointed = n; input.over(n < 0 ? null : places[n].id); }
  }, { signal });
  canvas.addEventListener("pointerleave", () => { if (grab) return; pointed = -1; input.over(null); go(); }, { signal });
  canvas.addEventListener("click", (e) => { if (dragged) { dragged = false; return; } const [x, y] = where(e), n = nearest(x, y); input.pick(n < 0 ? null : places[n].id); }, { signal });

  function size() {
    const w = frame.clientWidth; phone = matchMedia(PHONE).matches; let h = frame.clientHeight; const now = `${w}x${phone ? "" : h}`; if (w < 50 || now === was) return; was = now; const flat = TALL / 360;
    // no wider than leaves both of them on the screen, where there is height for that
    const s = Math.min(w, Math.max(320, (innerHeight - 62) / (0.94 + flat))), side = phone && way === 1 && w > innerHeight * 1.2;
    if (phone) { h = side ? Math.max(230, innerHeight - 92) : way !== 1 ? w : Math.round(s * 0.94 + s * flat + 14); frame.style.height = `${h}px`; } else frame.style.height = "";
    W = w; H = h; D = Math.min(2, devicePixelRatio || 1); canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); canvas.style.width = W + "px"; canvas.style.height = H + "px";
    if (way === 1) {
      // on its side, one beside the other
      if (side) { const r = h / 2 - 8, k = Math.min(w - r * 2 - 56, (h - 20) / flat), x = (w - r * 2 - 28 - k) / 2; panes = [globe(x + r, h / 2, r), sheet(x + r * 2 + 28, (h - k * flat) / 2, k)]; }
      else if (phone) panes = [globe(W / 2, s * 0.45 + 6, s * 0.45), sheet((W - s) / 2 + 14, s * 0.94 + 6, s - 28)];
      else { const s = Math.min(W - 390, (H * 0.4) / flat), low = s * flat, r = Math.min((H - low - 78) / 2, s / 2); panes = [globe(W / 2, r + 38, r), sheet((W - s) / 2, H - low - 14, s)]; }
    } else if (way === 3) panes = [globe(W / 2, H / 2 + 8, Math.min(H / 2 - 36, phone ? W / 2 - 14 : W / 2 - 200))]; else panes = [round(W / 2, H / 2, Math.min(H / 2 - 10, phone ? W / 2 - 8 : W / 2 - 190))];
    painted = ""; go();
  }
  const colour = () => { if (!canvas.isConnected) return; ink = getComputedStyle(canvas).color; bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#fff"; rgb = ink.match(/\d+/g)!.map(Number); painted = ""; go(); };
  let rz: ReturnType<typeof setTimeout> | undefined;
  const sized = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(size, was ? 160 : 0); }); sized.observe(frame);
  const theme = new MutationObserver(colour); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  colour();
  const beat = calm ? undefined : setInterval(() => { if (document.hidden) return; blink++; go(); }, 700);

  return {
    light(ids, t, by = false) {
      if (by !== alone) { alone = by; if (alone) view.to = null; }
      lit = new Set(ids.map(index).filter((n) => n >= 0)); const next = t && tours[t] ? tours[t].map(index) : []; if (next.join() !== tour.join()) { tour = next; drawn = gone = 0; measure(); }
      // the globe turns to what is pointed at, unless it was found on the globe itself
      if (way !== 2 && lit.size && !tour.length && !alone && pointed < 0) { view.to = [...places[[...lit][0]].at]; view.quick = 0.07; } go();
    },
    centre(id) { open = id ? index(id) : -1; if (way !== 2 && !id) return; view.to = [...places[Math.max(0, index(id ?? HOME))].at]; view.quick = 0.06; go(); },
    stop() { off.abort(); clearInterval(beat); sized.disconnect(); theme.disconnect(); clearTimeout(rz); cancelAnimationFrame(raf); frame.style.height = ""; },
  };
}
