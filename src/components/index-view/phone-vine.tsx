"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef } from "react";
import { calm, films, type PhoneShelf, type PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

type Spot = { x: number; y: number; w: number; h: number } & ({ work: PhoneWork; title?: undefined } | { work?: undefined; title: string });
/** How wide each is, by its shape, taking turns so that no two neighbours match. Hundredths of the screen. */
const WIDE = [90, 55, 57, 80, 50, 58, 52], TALL = [50, 42, 47, 40], SQUARE = [58, 46, 52];

/** Two sides that fill as they go, on a sheet 390 wide: a wide picture takes both, a small one whichever side is shorter. */
function lay(shelves: PhoneShelf[]) {
  const W = 390, E = 14, out: Spot[] = []; let l = 8, r = 8, a = 0, b = 0, c = 0, flip = false;
  for (const s of shelves) {
    const y = Math.max(l, r) + (out.length ? 40 : 6), w = s.title.length * 9 + 18; out.push({ title: s.title, x: flip ? W - E - w - 26 : E + 26, y, w, h: 28 }); flip = !flip; l = y + 56; r = l + 30;
    for (const work of s.works) {
      const k = work.shape, w = work.pic ? Math.round((k > 1.2 ? WIDE[a++ % WIDE.length] : k < 0.9 ? TALL[b++ % TALL.length] : SQUARE[c++ % SQUARE.length]) * 3.7) : 172, h = work.pic ? Math.round(w / k) : 0, name = Math.ceil((work.short.length * 7.6 + 14) / w) * 20 + 4;
      if (w > 220) { const y = Math.max(l, r); out.push({ work, x: flip ? W - w : 0, y, w, h }); flip = !flip; l = r = y + h + name + 22; if (flip) l += 30; else r += 30; continue; }
      const left = l <= r, other = left ? r - l : l - r, y = left ? l : r; out.push({ work, x: left ? (other > h + name ? E + 14 : 0) : W - w - (other > h + name ? E + 14 : 0), y, w, h }); if (left) l = y + h + name + 20; else r = y + h + name + 20;
    }
  }
  return { spots: out, H: Math.max(l, r) };
}

/**
 * The pictures at their own shapes, joined by slime mould that grows down the
 * page as it is scrolled. It keeps to the gaps between them, and leads from the
 * words for each kind of work to the works.
 */
export function PhoneVine({ shelves }: { shelves: PhoneShelf[] }) {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), { spots, H } = useMemo(() => lay(shelves), [shelves]);
  useEffect(() => films(root.current!), []);
  useEffect(() => {
    const e = root.current!, cv = canvas.current!, c = cv.getContext("2d")!, still = calm(), gw = 195, gh = Math.ceil(H / 2), S = gw * gh; let raf = 0, front = 0, tone: Float32Array | null = null, img: ImageData | null = null, ink = [0, 0, 0], drawn = "";
    function grow() {
      let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, cell = 9, nx = Math.ceil(gw / cell), ny = Math.ceil(gh / cell);
      const P = Array.from({ length: nx * ny }, (_, i) => [((i % nx) + 0.1 + rnd() * 0.8) * cell, (((i / nx) | 0) + 0.1 + rnd() * 0.8) * cell]), A: { a: number; b: number; len: number; cost: number; use: number }[] = [], next: number[][] = P.map(() => []);
      // it can cross behind a picture, but would rather go round
      const under = ([x, y]: number[]) => spots.some((s) => s.work && x * 2 > s.x + 8 && x * 2 < s.x + s.w - 8 && y * 2 > s.y + 8 && y * 2 < s.y + s.h + 14);
      P.forEach((p, a) => { const x = a % nx, y = (a / nx) | 0; for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || X >= nx || Y >= ny) continue; const b = Y * nx + X, len = Math.hypot(p[0] - P[b][0], p[1] - P[b][1]); next[a].push(A.length); next[b].push(A.length); A.push({ a, b, len, cost: len * (0.6 + rnd() * 1.3) * (under([(p[0] + P[b][0]) / 2, (p[1] + P[b][1]) / 2]) ? 5 : 1), use: 0 }); } });
      const closest = (x: number, y: number) => { let n = 0, d = Infinity; P.forEach((p, i) => { const g = Math.hypot(p[0] - x, p[1] - y); if (g < d) { d = g; n = i; } }); return n; };
      const walk = (from: number, to: number) => { const far = new Map([[from, 0]]), via = new Map<number, number>(), open = new Set([from]), done = new Set<number>(); while (open.size) { let n = -1, d = Infinity; for (const o of open) if (far.get(o)! < d) { d = far.get(o)!; n = o; } if (n === to) break; open.delete(n); done.add(n); for (const k of next[n]) { const q = A[k], o = q.a === n ? q.b : q.a, g = d + q.cost; if (!done.has(o) && g < (far.get(o) ?? Infinity)) { far.set(o, g); via.set(o, k); open.add(o); } } } for (let n = to; n !== from; ) { const k = via.get(n); if (k === undefined) break; const q = A[k]; q.use++; q.cost *= 0.55; n = q.a === n ? q.b : q.a; } };
      const home = spots.map((s) => closest(clampX(s.x + s.w * (s.work ? (s.x < 60 ? 0.86 : 0.14) : 0.5)) / 2, (s.y + (s.work ? s.h * 0.62 : s.h / 2)) / 2)); let word = 0;
      spots.forEach((s, i) => { if (!i) return; if (s.title) { walk(home[i - 1], home[i]); walk(home[Math.max(0, i - 2)], home[i]); word = i; return; } walk(home[i - 1], home[i]); walk(home[Math.max(word, i - 3)], home[i]); });
      // and it feels about in the gaps for more
      spots.forEach((s, i) => { for (let n = 0; n < 3; n++) { const x = 4 + rnd() * (gw - 8), y = Math.max(4, Math.min(gh - 4, s.y / 2 + (rnd() - 0.2) * 130)); if (!under([x, y])) walk(home[i], closest(x, y)); } });
      const t = new Float32Array(S);
      for (const q of A) if (q.use) { const [ax, ay] = P[q.a], [bx, by] = P[q.b], wide = 0.2 + Math.sqrt(q.use) * 0.62, R = 15; for (let y = Math.max(0, (Math.min(ay, by) - R) | 0); y < Math.min(gh, Math.max(ay, by) + R); y++) for (let x = Math.max(0, (Math.min(ax, bx) - R) | 0); x < Math.min(gw, Math.max(ax, bx) + R); x++) { const u = x + 3 * Math.sin(y * 0.17) + 1.6 * Math.sin(y * 0.41 + x * 0.13), v = y + 3 * Math.sin(x * 0.15 + 2) + 1.6 * Math.sin(x * 0.37 + y * 0.11), f = Math.max(0, Math.min(1, ((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / (q.len * q.len))), d = Math.hypot(u - ax - (bx - ax) * f, v - ay - (by - ay) * f), g = d < wide ? 1.2 : Math.max(0, 0.2 * (1 - (d - wide) / 8)), i = y * gw + x; if (g > t[i]) t[i] = g; } }
      return t;
    }
    const clampX = (x: number) => Math.max(8, Math.min(382, x));
    function draw() {
      raf = 0; if (!e.offsetParent) return; const k = e.clientWidth / 390, box = e.getBoundingClientRect(), top = Math.max(0, Math.floor(-box.top / k / 2) - 60), rows = Math.min(gh - top, Math.ceil(innerHeight / k / 2) + 120); if (rows < 1) return;
      tone ??= grow(); const goal = (innerHeight * 0.92 - box.top) / k / 2; if (still) front = 1e6; else if (goal > front) front += Math.max(1.2, (goal - front) * 0.07); const more = goal > front + 1, now = [top, rows, front | 0, ink].join();
      if (now !== drawn) {
        drawn = now; if (!img || img.height !== rows) { cv.width = gw; cv.height = rows; img = c.createImageData(gw, rows); } const d = img.data; d.fill(0); cv.style.top = `${top * 2 * k}px`; cv.style.height = `${rows * 2 * k}px`;
        for (let y = 0; y < rows; y++) for (let x = 0; x < gw; x++) { const q = tone[(y + top) * gw + x]; if (!q) continue; const tip = y + top + 16 * Math.sin(x * 0.07 + (y + top) * 0.02) + 7 * Math.sin(x * 0.23); if (tip > front) continue; if (q * Math.min(1, (front - tip) / 26 + 0.25) > (52.9829189 * ((0.06711056 * x + 0.00583715 * (y + top)) % 1)) % 1) { const i = (y * gw + x) * 4; d[i] = ink[0]; d[i + 1] = ink[1]; d[i + 2] = ink[2]; d[i + 3] = 255; } }
        c.putImageData(img, 0, 0);
      }
      if (more) go();
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); }, colour = () => { ink = getComputedStyle(cv).color.match(/\d+/g)!.map(Number); go(); };
    const theme = new MutationObserver(colour); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); addEventListener("scroll", go, { passive: true }); addEventListener("resize", go); colour();
    return () => { theme.disconnect(); removeEventListener("scroll", go); removeEventListener("resize", go); cancelAnimationFrame(raf); };
  }, [spots, H]);
  const u = (n: number) => `calc(var(--u) * ${n})`;
  return (
    <div className="as-vine" ref={root} style={{ height: u(H) }}>
      <canvas ref={canvas} aria-hidden />
      {spots.map((s) => s.title !== undefined ? (
        <h2 key={s.title} style={{ left: u(s.x), top: u(s.y) }}>{s.title.toLowerCase()}</h2>
      ) : (
        <WorkLink key={s.work!.id} href={s.work!.url} data-id={s.work!.id} className={`row${s.x < 60 ? "" : " right"}${s.work!.pic ? "" : " bare"}`} style={{ left: u(s.x), top: u(s.y), width: u(s.w) }}>
          {s.work!.pic && <span className="pic" data-clip={s.work!.clip ?? undefined} style={{ height: u(s.h) }}><img src={s.work!.pic} srcSet={s.work!.set} sizes={`${Math.round(s.w / 3.9)}vw`} alt="" loading="lazy" decoding="async" /></span>}
          <b><span>{s.work!.short}</span></b>
        </WorkLink>
      ))}
    </div>
  );
}
