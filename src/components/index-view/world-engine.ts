/**
 * Draws the world (world-map.tsx). The land around every place on the list is
 * filled with what was shown there, as far as the next one; land that is far
 * from all of them is left as a faint grain. There are three ways of filling it:
 *
 * 1 words: the names of the places and the works, set in running lines.
 * 2 grain: seen from one place, with every other place at its true distance
 *   and direction. Pressing another rolls the world over to it.
 * 3 pictures: the work itself.
 *
 * In 1 and 3 the world swells under the pointer, so that the small, busy parts
 * can be read. A phone sees all three from one place, which fits it best.
 */
import { land, places, tours, water } from "@/content/world";

export interface WorldInput { way: number; /** what fills each place's land: its works by name, and a picture */ words: Record<string, string>; pictures: Record<string, string | null>; pick(id: string | null): void; over(id: string | null): void }
export interface WorldHandle { light(ids: string[], tour: string | null): void; centre(id: string | null): void; stop(): void }

const RW = 1440, RH = 720, RAD = Math.PI / 180, FACE = "Arial, Helvetica, sans-serif", HOME = places[0].id;
/** Land that is near nothing, and how near is near, in degrees. */
const BARE = 255, NEAR = 15;
const TOP = 76, FOOT = -56, FROM = -25;
/** The swell: how far it reaches, how much it enlarges, and how far the pointer can move inside it before it follows. */
const REACH = 210, SWELL = 3.4, SLACK = 70;
const up = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2));
const unit = ([lon, lat]: number[]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const spin = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/** For every quarter of a degree, whose land it is (0 for the sea, BARE for nobody's) and how far it is from home. */
let shared: { whose: Uint8Array; far: Uint8Array } | null = null;
function share() {
  if (shared) return shared;
  const cv = document.createElement("canvas"); cv.width = RW; cv.height = RH; const c = cv.getContext("2d", { willReadFrequently: true })!;
  const shape = (list: number[][]) => { c.beginPath(); for (const p of list) for (const turn of [-360, 0, 360]) { for (let i = 0; i < p.length; i += 2) { const x = (p[i] + turn + 180) * 4, y = (90 - p[i + 1]) * 4; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); } c.fill(); };
  shape(land); c.globalCompositeOperation = "destination-out"; shape(water);
  const px = c.getImageData(0, 0, RW, RH).data, whose = new Uint8Array(RW * RH), far = new Uint8Array(RW * RH), P = places.map((p) => unit(p.at)), cos = Array.from({ length: RW }, (_, x) => Math.cos((x / 4 - 180) * RAD)), sin = Array.from({ length: RW }, (_, x) => Math.sin((x / 4 - 180) * RAD));
  for (let y = 0; y < RH; y++) { const lat = (90 - y / 4) * RAD, cl = Math.cos(lat), sl = Math.sin(lat); for (let x = 0; x < RW; x++) { const i = y * RW + x; if (px[i * 4 + 3] < 110) continue; const a = cl * cos[x], b = cl * sin[x]; let best = -2, n = 0; for (let k = 0; k < P.length; k++) { const d = a * P[k][0] + b * P[k][1] + sl * P[k][2]; if (d > best) { best = d; n = k; } } const ragged = NEAR + 3.4 * Math.sin(x * 0.045 + Math.sin(y * 0.06) * 1.7) + 2.4 * Math.sin(y * 0.085 + Math.sin(x * 0.07) * 2); whose[i] = best > Math.cos(ragged * RAD) ? n + 1 : BARE; far[i] = Math.acos(Math.max(-1, Math.min(1, a * P[0][0] + b * P[0][1] + sl * P[0][2]))) / RAD; } }
  // a town on the coast may stand just off this land
  return (shared = { whose, far });
}

export function mountWorld(canvas: HTMLCanvasElement, input: WorldInput): WorldHandle {
  const { way } = input, frame = canvas.parentElement!, c = canvas.getContext("2d")!, off = new AbortController(), { signal } = off, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, { whose, far } = share();
  const back = document.createElement("canvas"), b = back.getContext("2d")!;
  let W = 0, H = 0, D = 1, round = false, k = 1, y0 = 0, cx = 0, cy = 0, R = 0, raf = 0, was = "";
  let lit = new Set<number>(), tour: number[] = [], drawnTour = 0, front = calm ? 999 : 0, ink = "#1d2ad8", bg = "#fff", rgb = [0, 0, 0];
  /** the swell, and the place the world is seen from */
  const lens = { x: 0, y: 0, tx: 0, ty: 0, m: 0, want: 0 }, view = { lon: places[0].at[0], lat: places[0].at[1], from: [0, 0], to: null as number[] | null, t: 0 };
  const index = (id: string) => places.findIndex((p) => p.id === id);
  let colX = new Int16Array(0), rowY = new Int16Array(0);

  /* ---------- from the sheet to the world and back ---------- */
  function look(x: number, y: number): number {
    if (!round) {
      if (lens.m > 0.01) { const dx = x - lens.x, dy = y - lens.y, d = Math.hypot(dx, dy); if (d < REACH) { const s = d / REACH, z = 1 / (lens.m + 1 - lens.m * s); x = lens.x + dx * z; y = lens.y + dy * z; } }
      const i = x | 0, j = y | 0; return i < 0 || j < 0 || i >= W || j >= H || rowY[j] < 0 ? -1 : rowY[j] * RW + colX[i];
    }
    const dx = (x - cx) / R, dy = (cy - y) / R, r = Math.hypot(dx, dy); if (r >= 1) return -1; if (r < 1e-4) return cell(view.lon, view.lat);
    const a = r * Math.PI, sc = Math.sin(a), cc = Math.cos(a), s0 = Math.sin(view.lat * RAD), c0 = Math.cos(view.lat * RAD);
    return cell(view.lon + Math.atan2(dx * sc, r * c0 * cc - dy * s0 * sc) / RAD, Math.asin(Math.max(-1, Math.min(1, cc * s0 + (dy * sc * c0) / r))) / RAD);
  }
  const cell = (lon: number, lat: number) => Math.max(0, Math.min(RH - 1, ((90 - lat) * 4) | 0)) * RW + ((((lon + 180) * 4) | 0) + RW) % RW;
  function spot([lon, lat]: number[]): [number, number] {
    if (round) {
      const s0 = Math.sin(view.lat * RAD), c0 = Math.cos(view.lat * RAD), s = Math.sin(lat * RAD), q = Math.cos(lat * RAD), l = (lon - view.lon) * RAD, cc = Math.max(-1, Math.min(1, s0 * s + c0 * q * Math.cos(l))), a = Math.acos(cc), z = a < 1e-4 ? 1 : a / Math.sin(a);
      return [cx + (R / Math.PI) * z * q * Math.sin(l), cy - (R / Math.PI) * z * (c0 * s - s0 * q * Math.cos(l))];
    }
    let x = ((((lon - FROM) % 360) + 360) % 360) * k + (W - 360 * k) / 2, y = y0 - (up(lat) / RAD) * k;
    if (lens.m > 0.01) { const dx = x - lens.x, dy = y - lens.y, d = Math.hypot(dx, dy); if (d < REACH) { const s = d / REACH, z = (lens.m + 1) / (lens.m * s + 1); x = lens.x + dx * z; y = lens.y + dy * z; } }
    return [x, y];
  }

  /* ---------- 1: words ---------- */
  const TYPE = 9.2, LINE = 10.4; let glyphs: { plain: Set2; bold: Set2 } | null = null;
  interface Set2 { ink: HTMLCanvasElement; bg: HTMLCanvasElement; x: Map<string, [number, number]>; }
  /** What is written on each place's land: its name in bold, then its works. `starts` are where a word begins. */
  const text = places.map((p) => { const name = p.name.toLowerCase() + "  ", all = name + input.words[p.id].toLowerCase() + "  "; const starts = [0]; for (let i = name.length; i < all.length; i++) if (all[i - 1] === " " && all[i] !== " ") starts.push(i); return { all, name: name.length, starts }; });
  function setType() {
    const chars = [...new Set(text.flatMap((t) => [...t.all]))], make = (weight: string): Set2 => {
      const x = new Map<string, [number, number]>(), sheet = (colour: string) => { const e = document.createElement("canvas"); e.width = Math.ceil(chars.length * 14 * D); e.height = Math.ceil(LINE * D); const g = e.getContext("2d")!; g.scale(D, D); g.font = `${weight} ${TYPE}px ${FACE}`; g.textBaseline = "middle"; g.fillStyle = colour; chars.forEach((ch, i) => { g.fillText(ch, i * 14 + 1, LINE / 2 + 0.4); x.set(ch, [i * 14, g.measureText(ch).width]); }); return e; };
      return { ink: sheet(ink), bg: sheet(bg), x };
    };
    glyphs = { plain: make("400"), bold: make("700") };
  }
  function words() {
    if (!glyphs) setType(); const any = lit.size > 0;
    for (let row = 0, y = 0; y < H; row++, y += LINE) {
      let run = 0, i = 0;
      for (let x = 0; x < W;) {
        const q = look(x + 2.5, y + LINE / 2), t = q < 0 || far[q] > front || whose[q] === BARE ? 0 : whose[q]; if (!t) { run = 0; x += 2.5; continue; }
        const T = text[t - 1]; if (t !== run) { run = t; i = T.starts[row % 2 ? (row * 5 + t) % T.starts.length : 0]; }
        const ch = T.all[i], on = any && lit.has(t - 1), G = i < T.name ? glyphs!.bold : glyphs!.plain, [sx, w] = G.x.get(ch)!;
        if (on) { c.globalAlpha = 1; c.fillStyle = ink; c.fillRect(x, y, w + 0.6, LINE + 0.6); }
        c.globalAlpha = any && !on ? 0.34 : 1; if (ch !== " ") c.drawImage(on ? G.bg : G.ink, sx * D, 0, 13 * D, LINE * D, x - 1, y, 13, LINE);
        x += w; i = (i + 1) % T.all.length;
      }
    }
    c.globalAlpha = 1;
  }

  /* ---------- 2: grain, and 3: pictures ---------- */
  const shots: ({ d: Uint8ClampedArray; w: number; h: number; x: number; y: number; z: number; tall: number } | null)[] = places.map(() => null);
  async function loadShots() {
    // the part of the world each picture has to cover, measured from its place
    const box = places.map(() => [0, 0, 0, 0]); for (let y = 0; y < RH; y += 2) for (let x = 0; x < RW; x += 2) { const n = whose[y * RW + x]; if (!n || n === BARE) continue; const p = places[n - 1].at, u = spin(x / 4 - 180 - p[0]) * 4, v = y - (90 - p[1]) * 4, e = box[n - 1]; if (Math.abs(u) > 330) continue; e[0] = Math.min(e[0], u); e[1] = Math.min(e[1], v); e[2] = Math.max(e[2], u); e[3] = Math.max(e[3], v); }
    await Promise.all(places.map(async (p, n) => {
      const src = input.pictures[p.id]; if (!src) return; const im = new Image(); im.src = src; try { await im.decode(); } catch { return; } if (signal.aborted) return;
      const w = 540, h = Math.round((w * im.naturalHeight) / im.naturalWidth), e = document.createElement("canvas"); e.width = w; e.height = h; const g = e.getContext("2d", { willReadFrequently: true })!; g.drawImage(im, 0, 0, w, h);
      const tall = 1 / Math.cos(p.at[1] * RAD), q = box[n], bw = q[2] - q[0] + 8, bh = (q[3] - q[1] + 8) * tall;
      shots[n] = { d: g.getImageData(0, 0, w, h).data, w, h, x: (q[0] + q[2]) / 2, y: (q[1] + q[3]) / 2, z: Math.min(w / bw, h / bh), tall }; go();
    }));
  }
  let sheet: ImageData | null = null;
  function fill() {
    const pictured = way === 3, px = pictured ? 1 : 2, bare = way === 2 ? 0.24 : 0.17, w = Math.ceil(W / px), h = Math.ceil(H / px); if (back.width !== w || back.height !== h) { back.width = w; back.height = h; }
    if (sheet?.width !== w || sheet.height !== h) sheet = b.createImageData(w, h); else new Uint32Array(sheet.data.buffer).fill(0);
    const d = sheet.data, any = lit.size > 0, x1 = round ? Math.min(w, Math.ceil((cx + R) / px)) : w, X0 = round ? Math.max(0, Math.floor((cx - R) / px)) : 0;
    for (let y = 0; y < h; y++) for (let x = X0; x < x1; x++) {
      const q = look(x * px + px / 2, y * px + px / 2); if (q < 0) continue; const n = whose[q]; if (!n || far[q] > front || (way === 1 && n !== BARE)) continue;
      const i = (y * w + x) * 4, on = any && lit.has(n - 1), s = pictured && n !== BARE ? shots[n - 1] : null;
      if (s) {
        const u = q % RW, v = (q / RW) | 0, p = places[n - 1].at; let du = u - (p[0] + 180) * 4; if (du > 720) du -= RW; else if (du < -720) du += RW;
        const a = Math.max(0, Math.min(s.w - 1, (s.w / 2 + (du - s.x) * s.z) | 0)), e = Math.max(0, Math.min(s.h - 1, (s.h / 2 + (v - (90 - p[1]) * 4 - s.y) * s.tall * s.z) | 0)), o = (e * s.w + a) * 4;
        d[i] = s.d[o]; d[i + 1] = s.d[o + 1]; d[i + 2] = s.d[o + 2]; d[i + 3] = any && !on ? 60 : 255; continue;
      }
      const gx = pictured ? x >> 1 : x, gy = pictured ? y >> 1 : y, grain = (52.9829189 * ((0.06711056 * gx + 0.00583715 * gy) % 1)) % 1, tone = n === BARE ? (any ? bare * 0.7 : bare) : pictured ? 0.5 : on ? 1 : any ? 0.2 : 0.36 + 0.16 * Math.sin((q % RW) * 0.09 + Math.sin(q / RW * 0.05) * 2) * Math.sin((q / RW) * 0.11) + (front - far[q] < 7 ? 0.5 : 0);
      if (tone > grain) { d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = 255; }
    }
    b.putImageData(sheet, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(back, 0, 0, w * px, h * px); c.imageSmoothingEnabled = true;
  }

  /* ---------- names and the way a tour went ---------- */
  let boxes: { n: number; x: number; y: number; w: number; h: number }[] = [];
  const tagY = places.map(() => NaN);
  /** Seen from one place, every other is named at the side, in the order they come, on a line of its own. */
  function sides() {
    c.font = `13px ${FACE}`; c.textBaseline = "middle"; const at = places.map((p) => spot(p.at)), half = [places.map((_, n) => n).filter((n) => at[n][0] < cx), places.map((_, n) => n).filter((n) => at[n][0] >= cx)];
    // neither side much longer than the other
    for (const [a, o, sign] of [[half[0], half[1], -1], [half[1], half[0], 1]] as const) { a.sort((p, q) => sign * (at[q][0] - at[p][0])); while (a.length > 20) o.push(a.pop()!); }
    let moving = false; boxes = [];
    half.forEach((list, right) => {
      list.sort((a, e) => at[a][1] - at[e][1]); const step = Math.min(34, (H - 40) / list.length), top = H / 2 - ((list.length - 1) * step) / 2;
      list.forEach((n, i) => {
        const want = top + i * step; if (Number.isNaN(tagY[n]) || calm) tagY[n] = want; else if (Math.abs(want - tagY[n]) > 0.4) { tagY[n] += (want - tagY[n]) * 0.16; moving = true; } else tagY[n] = want;
        const on = lit.has(n), any = lit.size > 0, name = places[n].name.toLowerCase(), w = c.measureText(name).width, x = right ? W - w - 6 : 6, y = tagY[n], [px, py] = at[n], edge = right ? x - 7 : x + w + 7;
        c.strokeStyle = c.fillStyle = ink; c.lineWidth = on ? 1.3 : 0.7; c.globalAlpha = on ? 1 : any ? 0.1 : 0.42; c.beginPath(); c.moveTo(edge, y); c.bezierCurveTo((edge + px) / 2, y, (edge + px) / 2, py, px, py); c.stroke();
        c.globalAlpha = on || !any ? 1 : 0.4; if (on) { c.fillRect(x - 4, y - 9, w + 8, 18); c.fillStyle = bg; } c.fillText(name, x, y + 0.5); c.globalAlpha = 1; boxes.push({ n, x: x - 6, y: y - step / 2, w: w + 12, h: step });
      });
    });
    return moving;
  }
  /** Otherwise only what is lit is named, beside where it is. */
  function names() {
    boxes = []; if (!lit.size) return; const size = W < 700 ? 12 : 13; c.font = `${size}px ${FACE}`; c.textBaseline = "middle"; const put: number[][] = [], list = [...lit].map((n) => ({ n, at: spot(places[n].at), w: c.measureText(places[n].name.toLowerCase()).width })).sort((a, e) => a.at[1] - e.at[1]);
    for (const { n, at: [x, y], w } of list) {
      let best: number[] | null = null, least = Infinity;
      for (const r of [9, 22, 38, 58, 82, 110]) for (let a = 0; a < 16; a++) { const t = (a / 16) * 6.283, X = x + Math.cos(t) * r + (Math.cos(t) > 0.3 ? 0 : Math.cos(t) < -0.3 ? -w : -w / 2), Y = y + Math.sin(t) * r, hit = put.filter((p) => X < p[0] + p[2] + 9 && X + w > p[0] - 9 && Math.abs(Y - p[1]) < size + 6).length, out = X < 6 || X + w > W - 6 || Y < 12 || Y > H - 12 ? 1 : 0, cost = hit * 40 + out * 60 + r * 0.12 + (Math.cos(t) > 0.9 ? 0 : 1); if (cost < least) { least = cost; best = [X, Y, w, r]; } }
      put.push(best!); c.strokeStyle = ink; c.lineWidth = 1.2;
      if (best![3] > 12) { c.beginPath(); c.moveTo(x, y); c.lineTo(Math.max(best![0], Math.min(best![0] + w, x)), best![1]); c.stroke(); }
      c.fillStyle = bg; c.fillRect(best![0] - 6, best![1] - size * 0.8 - 1, w + 12, size * 1.6 + 2); c.fillStyle = ink; c.fillRect(best![0] - 5, best![1] - size * 0.8, w + 10, size * 1.6); c.fillStyle = bg; c.fillText(places[n].name.toLowerCase(), best![0], best![1] + 0.5);
      boxes.push({ n, x: best![0] - 5, y: best![1] - 10, w: w + 10, h: 20 });
    }
  }
  function route() {
    if (tour.length < 2) return false; const P: number[][] = [];
    for (let i = 1; i < tour.length; i++) {
      const a = places[tour[i - 1]].at, e = places[tour[i]].at;
      if (round) { const u = unit(a), v = unit(e), g = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))), s = Math.sin(g) || 1; for (let t = 0; t <= 40; t++) { const f = t / 40, p = Math.sin((1 - f) * g) / s, q = Math.sin(f * g) / s, z = [0, 1, 2].map((o) => u[o] * p + v[o] * q); P.push(spot([Math.atan2(z[1], z[0]) / RAD, Math.asin(Math.max(-1, Math.min(1, z[2]))) / RAD])); } }
      else { const [ax, ay] = spot(a), [bx, by] = spot(e), mx = (ax + bx) / 2 - (by - ay) * 0.16, my = (ay + by) / 2 - Math.hypot(bx - ax, by - ay) * 0.17; for (let t = 0; t <= 40; t++) { const f = t / 40; P.push([(1 - f) ** 2 * ax + 2 * f * (1 - f) * mx + f * f * bx, (1 - f) ** 2 * ay + 2 * f * (1 - f) * my + f * f * by]); } }
    }
    if (drawnTour < 1) drawnTour = calm ? 1 : Math.min(1, drawnTour + 0.0125); const upto = Math.ceil(P.length * drawnTour);
    // the far side of the world is one place drawn all the way round: a line that crosses it is lifted, not dragged round the edge
    for (const [colour, width] of [[bg, 4.5], [ink, 1.6]] as const) { c.strokeStyle = colour; c.lineWidth = width; c.lineJoin = "round"; c.beginPath(); for (let i = 0; i < upto; i++) if (i && Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) < (round ? R * 0.5 : 1e4)) c.lineTo(P[i][0], P[i][1]); else c.moveTo(P[i][0], P[i][1]); c.stroke(); }
    return drawnTour < 1;
  }

  /* ---------- drawing ---------- */
  function draw() {
    raf = 0; if (!W) return; let more = false;
    if (front < 185) { front += 2.6; more = true; }
    if (!round) { const e = calm ? 1 : 0.2; lens.x += (lens.tx - lens.x) * e; lens.y += (lens.ty - lens.y) * e; lens.m += (lens.want - lens.m) * (calm ? 1 : 0.14); if (Math.abs(lens.tx - lens.x) + Math.abs(lens.ty - lens.y) > 0.3 || Math.abs(lens.want - lens.m) > 0.01) more = true; else lens.m = lens.want; }
    if (view.to) { view.t = calm ? 1 : Math.min(1, view.t + 0.018); const z = view.t < 0.5 ? 4 * view.t ** 3 : 1 - (2 - 2 * view.t) ** 3 / 2, u = unit(view.from), v = unit(view.to), g = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))), s = Math.sin(g) || 1, p = [0, 1, 2].map((o) => (u[o] * Math.sin((1 - z) * g) + v[o] * Math.sin(z * g)) / s); view.lon = Math.atan2(p[1], p[0]) / RAD; view.lat = Math.asin(Math.max(-1, Math.min(1, p[2]))) / RAD; if (view.t >= 1) { [view.lon, view.lat] = view.to; view.to = null; } more = true; }
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
    fill(); if (way === 1) words();
    if (round) { c.strokeStyle = ink; c.lineWidth = 0.7; c.globalAlpha = 0.5; c.beginPath(); c.arc(cx, cy, R, 0, 6.2832); c.stroke(); c.globalAlpha = 1; }
    if (route()) more = true; if (round && W >= 700) { if (sides()) more = true; } else names();
    if (more) go();
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(draw); };

  /* ---------- pointing ---------- */
  function nearest(x: number, y: number): number {
    const t = boxes.find((q) => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h); if (t) return t.n;
    let n = -1, least = round ? 26 : 34; places.forEach((p, i) => { const [a, e] = spot(p.at), g = Math.hypot(a - x, e - y); if (g < least) { least = g; n = i; } });
    if (n < 0) { const q = look(x, y); if (q >= 0 && whose[q] !== BARE) n = whose[q] - 1; } return n;
  }
  let pointed = -1;
  const where = (e: MouseEvent) => { const q = canvas.getBoundingClientRect(); return [e.clientX - q.x, e.clientY - q.y]; };
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return; const [x, y] = where(e);
    if (!round) { if (lens.want === 0) { lens.x = lens.tx = x; lens.y = lens.ty = y; lens.want = SWELL; } const dx = x - lens.tx, dy = y - lens.ty, g = Math.hypot(dx, dy); if (g > SLACK) { lens.tx += dx * (1 - SLACK / g); lens.ty += dy * (1 - SLACK / g); } go(); }
    const n = nearest(x, y); canvas.style.cursor = n < 0 ? "" : "pointer"; if (n !== pointed) { pointed = n; input.over(n < 0 ? null : places[n].id); }
  }, { signal });
  canvas.addEventListener("pointerleave", () => { lens.want = 0; pointed = -1; input.over(null); go(); }, { signal });
  canvas.addEventListener("click", (e) => { const [x, y] = where(e), n = nearest(x, y); input.pick(n < 0 ? null : places[n].id); }, { signal });

  function size() {
    const w = frame.clientWidth, h = frame.clientHeight, now = `${w}x${w < 700 ? "" : h}`; if (w < 50 || now === was) return; was = now;
    round = way === 2 || w < 700; W = w; D = Math.min(2, devicePixelRatio || 1); H = w < 700 ? w : h; frame.style.height = w < 700 ? `${w}px` : "";
    canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); canvas.style.width = W + "px"; canvas.style.height = H + "px";
    const tall = (up(TOP) - up(FOOT)) / RAD; k = Math.min(W / 360, H / tall); y0 = H / 2 + (((up(TOP) + up(FOOT)) / RAD) * k) / 2; cx = W / 2; cy = H / 2; R = Math.min(H / 2 - 10, W < 700 ? W / 2 - 10 : W / 2 - 190);
    colX = Int16Array.from({ length: W + 1 }, (_, x) => ((((Math.floor((FROM + (x - (W - 360 * k) / 2) / k + 180) * 4)) % RW) + RW) % RW)); const x0 = (W - 360 * k) / 2;
    rowY = Int16Array.from({ length: Math.ceil(H) + 1 }, (_, y) => { const lat = Math.atan(Math.sinh(((y0 - y) / k) * RAD)) / RAD; return lat > 83 || lat < -60 ? -1 : Math.floor((90 - lat) * 4); });
    // past either end of the sheet there is nothing, not the world again
    if (x0 > 0) for (let x = 0; x <= W; x++) if (x < x0 || x > W - x0) colX[x] = 0;
    glyphs = null; go();
  }
  const colour = () => { ink = getComputedStyle(canvas).color; bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#fff"; rgb = ink.match(/\d+/g)!.map(Number); glyphs = null; go(); };
  let rz: ReturnType<typeof setTimeout> | undefined;
  const sized = new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(size, was ? 160 : 0); }); sized.observe(frame);
  const theme = new MutationObserver(colour); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  colour(); if (way === 3) loadShots();

  return {
    light(ids, t) { lit = new Set(ids.map(index).filter((n) => n >= 0)); const next = t && tours[t] ? tours[t].map(index) : []; if (next.join() !== tour.join()) { tour = next; drawnTour = 0; } go(); },
    centre(id) { const to = places[Math.max(0, index(id ?? HOME))].at; if (!round || (to[0] === (view.to ?? [view.lon])[0] && !view.to)) return; view.from = [view.lon, view.lat]; view.to = [...to]; view.t = 0; go(); },
    stop() { off.abort(); sized.disconnect(); theme.disconnect(); clearTimeout(rz); cancelAnimationFrame(raf); frame.style.height = ""; },
  };
}
