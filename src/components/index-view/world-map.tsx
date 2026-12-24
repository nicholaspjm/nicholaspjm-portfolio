"use client";

import { useEffect, useRef, useState } from "react";
import { land, places, water, type Place } from "@/content/world";

const HOME = places[0], TOP = 74, FOOT = -52;
const up = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
/** The map opens on the Pacific, so that everything is on one side or the other of it. */
const east = (lon: number, from: number) => ((lon - from) % 360 + 360) % 360;
const PX = 2;
let pen: CanvasRenderingContext2D | null = null;
const measure = (t: string, size: number) => { pen ??= document.createElement("canvas").getContext("2d")!; pen.font = `${size}px Arial, Helvetica, sans-serif`; return pen.measureText(t).width; };

/**
 * Where the work has been shown. The land is the grain the slime mould is drawn
 * with: it spreads out from Melbourne, and the lines to every other place grow
 * after it. The pointer thickens the grain it passes over.
 */
export function WorldMap({ on, held, pick, over }: { on: string[]; held: string | null; pick(id: string | null): void; over(id: string | null): void }) {
  const frame = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), [box, setBox] = useState<{ W: number; H: number; from: number; k: number; y0: number } | null>(null);

  useEffect(() => {
    const f = frame.current!; let was = 0, t: ReturnType<typeof setTimeout> | undefined;
    const size = () => {
      const W = f.clientWidth, all = f.clientHeight; if (W < 50 || W === was) return; was = W;
      // a phone leaves out Europe and Africa, where there is nothing yet, to keep the rest readable
      const small = W < 700, from = small ? 74 : -25, span = small ? 256 : 360, tall = up(TOP) - up(FOOT);
      const k = small ? W / span : Math.min(W / span, all / ((tall * 180) / Math.PI)), H = small ? Math.round((tall * 180 * k) / Math.PI) : all;
      setBox({ W, H, from: from - (small ? 0 : (W / k - span) / 2), k, y0: H / 2 + ((up(TOP) + up(FOOT)) * 90 * k) / Math.PI });
    };
    const seen = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(size, was ? 160 : 0); }); seen.observe(f);
    return () => { seen.disconnect(); clearTimeout(t); };
  }, []);

  const xy = ([lon, lat]: [number, number]) => box ? [east(lon, box.from) * box.k, box.y0 - (up(lat) * 180 * box.k) / Math.PI] : [0, 0];

  useEffect(() => {
    if (!box) return;
    const cv = canvas.current!, c = cv.getContext("2d")!, off = new AbortController(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = Math.ceil(box.W / PX), h = Math.ceil(box.H / PX), S = w * h, k = box.k / PX; cv.width = w; cv.height = h;
    // the land, filled in once and read back as a mask; the seam falls in the Atlantic
    const shape = (list: number[][]) => { c.beginPath(); for (const p of list) for (const turn of [0, 360]) { const first = east(p[0], box.from) - (turn && 360); for (let i = 0; i < p.length; i += 2) { const x = (first + p[i] - p[0]) * k, y = box.y0 / PX - (up(Math.min(82, p[i + 1])) * 180 * k) / Math.PI; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); } c.fill(); };
    c.fillStyle = "#000"; shape(land); c.globalCompositeOperation = "destination-out"; shape(water); c.globalCompositeOperation = "source-over";
    const mask = c.getImageData(0, 0, w, h).data, img = c.createImageData(w, h), d = img.data;
    const cells: number[] = [], grain = new Float32Array(S), full = new Float32Array(S), far = new Float32Array(S), warm = new Float32Array(S);
    const [hx, hy] = xy(HOME.at).map((v) => v / PX), wave = (x: number, y: number) => Math.sin(x * 0.11 + Math.sin(y * 0.07) * 2) * Math.sin(y * 0.13 + Math.sin(x * 0.05) * 2);
    for (let i = 0; i < S; i++) {
      if (mask[i * 4 + 3] < 120) continue; const x = i % w, y = (i / w) | 0; cells.push(i);
      grain[i] = 0.02 + 0.96 * ((52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1)) % 1);
      // the coast is drawn firmly and the inside in patches, like something that has grown there
      let edge = false; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const j = (y + b) * w + x + a; if (x + a >= 0 && x + a < w && j >= 0 && j < S && mask[j * 4 + 3] < 120) edge = true; }
      full[i] = edge ? 0.85 : 0.3 + 0.2 * wave(x, y); far[i] = Math.hypot(x - hx, y - hy) * (1 + 0.16 * wave(x * 0.6, y * 0.6));
    }
    let raf = 0, front = calm ? 1e5 : 0, mx = -1, my = -1, last = 0;
    const colour = () => { const ink = getComputedStyle(cv).color.match(/\d+/g)!.map(Number); for (let i = 0; i < S; i++) { d[i * 4] = ink[0]; d[i * 4 + 1] = ink[1]; d[i * 4 + 2] = ink[2]; } };
    function draw(t: number) {
      raf = 0; if (t - last < 15) { raf = requestAnimationFrame(draw); return; } last = t; front += w / 70; let live = front < w * 1.3;
      for (const i of cells) {
        const g = (front - far[i]) / 22; if (g <= 0) { d[i * 4 + 3] = 0; continue; }
        if (mx >= 0) { const q = ((i % w) - mx) ** 2 + (((i / w) | 0) - my) ** 2; if (q < 500) warm[i] = Math.min(0.55, warm[i] + 0.12 * (1 - q / 500)); }
        if (warm[i] > 0.01) { warm[i] *= 0.955; live = true; }
        // the front itself is thick, then thins to what stays
        d[i * 4 + 3] = full[i] * Math.min(1, g) + warm[i] + (g < 1.6 ? 0.4 : 0) > grain[i] ? 255 : 0;
      }
      c.putImageData(img, 0, 0); if (live) raf = requestAnimationFrame(draw);
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    colour(); go();
    if (!calm) {
      frame.current!.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const b = cv.getBoundingClientRect(); mx = (e.clientX - b.x) / PX; my = (e.clientY - b.y) / PX; go(); }, { signal: off.signal });
      frame.current!.addEventListener("pointerleave", () => { mx = -1; }, { signal: off.signal });
    }
    const theme = new MutationObserver(() => { colour(); go(); }); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { off.abort(); theme.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [box]);

  const lit = new Set(places.filter((p) => p.id === held || p.works.some((w) => on.includes(w))).map((p) => p.id));
  const route = (p: Place) => { const [a, b] = xy(HOME.at), [x, y] = xy(p.at), lift = Math.hypot(x - a, y - b) * 0.22; return `M${a},${b}Q${(a + x) / 2 - (y - b) * 0.1},${(b + y) / 2 - lift} ${x},${y}`; };
  return (
    <div ref={frame} className={`web-map map-world${lit.size ? " busy" : ""}`} style={box && box.W < 700 ? { height: box.H } : undefined}>
      <canvas ref={canvas} aria-hidden style={box ? { width: Math.ceil(box.W / PX) * PX, height: Math.ceil(box.H / PX) * PX } : undefined} />
      {box && (
        <svg viewBox={`0 0 ${box.W} ${box.H}`} className="ready" role="group" aria-label="Map of the world: where the work has been shown" onClick={() => pick(null)}>
          {places.slice(1).map((p) => <path key={p.id} d={route(p)} pathLength={1} className={`e${lit.has(p.id) ? " on" : ""}`} />)}
          {places.map((p) => {
            const [x, y] = xy(p.at), left = p.side === "l", size = box.W < 700 ? 11 : 13, w = Math.ceil(measure(p.name, size)), tx = x + (left ? -7 : 7), ty = y + (p.dy ?? 0);
            return (
              <g key={p.id} data-id={p.id} className={`n${lit.has(p.id) ? " on" : ""}${p.id === held ? " sel" : ""}`} role="button" tabIndex={0} aria-label={p.name} aria-pressed={p.id === held}
                onClick={(e) => { e.stopPropagation(); pick(p.id === held ? null : p.id); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(p.id === held ? null : p.id); } }}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") over(p.id); }} onPointerLeave={() => over(null)}>
                <rect className="hit" x={left ? tx - w - 4 : tx - 4} y={ty - size * 0.68} width={w + 8} height={size * 1.36} />
                <text x={tx} y={ty} fontSize={size} style={{ textAnchor: left ? "end" : "start" }}>{p.name}</text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
