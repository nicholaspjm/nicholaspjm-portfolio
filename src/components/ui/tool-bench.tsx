"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Ways of taking the picture apart, one for each tool. */
export type Trick = "datamosh" | "blobs" | "cutouts" | "palette" | "weave" | "beams" | "plan" | "decks" | "radio" | "web" | "notes" | "upscale";
export interface BenchTool { name: string; trick: Trick; group: string; row: ReactNode }

/**
 * The tools, and one moving picture that each of them is tried on: pointing at
 * a tool puts the picture through it, the pointer over the picture works it,
 * and left alone it goes down the list. They are sketches of what the tools do,
 * drawn here, not the tools themselves.
 */
export function ToolBench({ tools, clip }: { tools: BenchTool[]; clip: string }) {
  const [on, setOn] = useState(0), canvas = useRef<HTMLCanvasElement>(null), trick = useRef<Trick>(tools[0].trick), busy = useRef(false);
  const choose = (i: number) => { trick.current = tools[i].trick; setOn(i); };

  useEffect(() => {
    const t = setInterval(() => { if (busy.current || document.hidden) return; setOn((i) => { const n = (i + 1) % tools.length; trick.current = tools[n].trick; return n; }); }, 5200);
    return () => clearInterval(t);
  }, [tools]);

  useEffect(() => {
    const cv = canvas.current!, c = cv.getContext("2d")!, off = new AbortController(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = Math.min(560, Math.round(cv.clientWidth)), h = Math.round((w * cv.clientHeight) / cv.clientWidth); if (w < 50) return; cv.width = w; cv.height = h;
    const vid = document.createElement("video"); vid.muted = vid.loop = vid.playsInline = true; vid.preload = "auto"; vid.src = clip; vid.play().catch(() => {});
    const GX = 48, GY = Math.round((GX * h) / w), cell = w / GX, sheet = (W: number, H: number) => { const e = document.createElement("canvas"); e.width = W; e.height = H; return e.getContext("2d", { willReadFrequently: W < 100 })!; };
    const tiny = sheet(GX, GY), held = sheet(w, h), spare = sheet(w, h);
    let raf = 0, was: Trick | null = null, t = 0, last = 0, mx = w / 2, my = h / 2, vx = 0, vy = 0, near = false, seen = true, d = new Uint8ClampedArray(GX * GY * 4);
    const cover = (to: CanvasRenderingContext2D, W = w, H = h) => { const k = Math.max(W / vid.videoWidth, H / vid.videoHeight), a = W / k, b = H / k; to.drawImage(vid, (vid.videoWidth - a) / 2, (vid.videoHeight - b) / 2, a, b, 0, 0, W, H); };
    const at = (x: number, y: number) => ((Math.max(0, Math.min(GY - 1, (y / cell) | 0)) * GX + Math.max(0, Math.min(GX - 1, (x / cell) | 0))) * 4);
    const rgb = (i: number) => `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`, light = (i: number) => (d[i] * 0.4 + d[i + 1] * 0.45 + d[i + 2] * 0.15) / 255;
    const dim = (a: number) => { c.fillStyle = `rgba(0,0,0,${a})`; c.fillRect(0, 0, w, h); }, black = () => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); };
    // the pointer, or a slow wander of its own
    const spot = (): [number, number] => near ? [mx, my] : [w * (0.5 + 0.3 * Math.sin(t * 0.7)), h * (0.5 + 0.26 * Math.sin(t * 1.1 + 1))];

    function find() {
      const v = new Float32Array(GX * GY); for (let i = 0; i < v.length; i++) v[i] = d[i * 4] * 1.1 + d[i * 4 + 1] * 0.4 - d[i * 4 + 2] * 0.9; const cut = v.slice().sort()[(v.length * 0.84) | 0], done = new Uint8Array(v.length), out: { x0: number; y0: number; x1: number; y1: number; n: number }[] = [];
      for (let s = 0; s < v.length; s++) { if (done[s] || v[s] < cut) continue; const q = [s], b = { x0: 99, y0: 99, x1: 0, y1: 0, n: 0 }; done[s] = 1;
        while (q.length) { const i = q.pop()!, x = i % GX, y = (i / GX) | 0; b.n++; b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x + 1); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y + 1); for (const j of [x ? i - 1 : -1, x < GX - 1 ? i + 1 : -1, i - GX, i + GX]) if (j >= 0 && j < v.length && !done[j] && v[j] >= cut) { done[j] = 1; q.push(j); } }
        if (b.n > 4) out.push(b); }
      return out.sort((a, b) => b.n - a.n).slice(0, 11).map((b) => ({ x: b.x0 * cell, y: b.y0 * cell, w: (b.x1 - b.x0) * cell, h: (b.y1 - b.y0) * cell }));
    }
    const lamps = Array.from({ length: 6 }, (_, i) => ({ x: ((i % 3) + 0.5) / 3, y: i < 3 ? 0.27 : 0.73 })), stars = Array.from({ length: 46 }, (_, i) => [((i * 0.618034) % 1) * 0.94 + 0.03, ((i * 0.754878) % 1) * 0.94 + 0.03]);
    const wave = (mid: number, tall: number, speed: number) => { const n = 90, step = w / n; for (let i = 0; i < n; i++) { const u = i + Math.floor(t * speed), k = at(((u * 37) % GX) * cell, ((u * 13) % GY) * cell), a = tall * (0.12 + 0.88 * light(k) * Math.abs(Math.sin(u * 0.9) * Math.sin(u * 0.23 + 1))); c.fillStyle = rgb(k); c.fillRect(i * step, mid - a, step - 1.5, a * 2); } };

    const tricks: Record<Trick, (fresh: boolean) => void> = {
      // blocks of an old frame dragged about by the movement of the new one
      datamosh(fresh) {
        if (fresh) cover(held); spare.drawImage(held.canvas, 0, 0); const B = 16, [x, y] = spot();
        for (let by = 0; by < h; by += B) for (let bx = 0; bx < w; bx += B) {
          const k = at(bx, by), g = Math.exp(-((bx - x) ** 2 + (by - y) ** 2) / 9000), a = light(k) * 6.3 + t * 0.5, dx = Math.cos(a) * 1.8 + (near ? vx * g * 1.5 : 0), dy = Math.sin(a) * 1.8 + (near ? vy * g * 1.5 : 0);
          held.drawImage(spare.canvas, Math.max(0, Math.min(w - B, bx - dx)), Math.max(0, Math.min(h - B, by - dy)), B, B, bx, by, B, B);
        }
        if (Math.random() < 0.5) { const by = Math.floor((Math.random() * h) / B) * B, bx = Math.floor((Math.random() * w) / B) * B, k = vid.videoWidth / w; held.drawImage(vid, bx * k, by * (vid.videoHeight / h), B * 3 * k, B * k, bx, by, B * 3, B); }
        c.drawImage(held.canvas, 0, 0);
      },
      blobs() {
        cover(c); dim(0.25); const list = find(); c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = 1; c.font = "10px Arial"; c.beginPath();
        list.forEach((b, i) => { for (const o of list.slice(i + 1, i + 3)) { c.moveTo(b.x + b.w / 2, b.y + b.h / 2); c.lineTo(o.x + o.w / 2, o.y + o.h / 2); } }); if (near && list[0]) list.slice(0, 5).forEach((b) => { c.moveTo(mx, my); c.lineTo(b.x + b.w / 2, b.y + b.h / 2); }); c.stroke();
        list.forEach((b) => { c.strokeRect(b.x + 0.5, b.y + 0.5, b.w, b.h); c.fillText(`${Math.round(b.x)}, ${Math.round(b.y)}`, b.x + 1, b.y - 4); });
      },
      cutouts() {
        black(); cover(spare); const list = find(); if (near) list.push({ x: Math.max(0, mx - 55), y: Math.max(0, my - 40), w: 110, h: 80 });
        c.strokeStyle = "#fff"; c.lineWidth = 1; list.forEach((b) => { const W = Math.min(b.w, w - b.x), H = Math.min(b.h, h - b.y); if (W < 1 || H < 1) return; c.drawImage(spare.canvas, b.x, b.y, W, H, b.x, b.y, W, H); c.strokeRect(b.x + 0.5, b.y + 0.5, W, H); });
      },
      // the six colours that stand for everything inside the frame
      palette() {
        cover(c); const [x, y] = spot(), R = w * 0.17, bag: number[][] = []; for (let a = -R; a < R; a += cell) for (let b = -R; b < R; b += cell) { const i = at(x + a, y + b); bag.push([d[i], d[i + 1], d[i + 2]]); }
        bag.sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2]); let mids = Array.from({ length: 6 }, (_, i) => bag[Math.floor(((i + 0.5) / 6) * bag.length)]);
        for (let r = 0; r < 4; r++) { const sum = mids.map(() => [0, 0, 0, 0]); for (const p of bag) { let k = 0, m = Infinity; mids.forEach((q, j) => { const g = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (g < m) { m = g; k = j; } }); sum[k][0] += p[0]; sum[k][1] += p[1]; sum[k][2] += p[2]; sum[k][3]++; } mids = sum.map((s, j) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : mids[j])); }
        const H = h * 0.24; mids.forEach((m, i) => { c.fillStyle = `rgb(${m.map(Math.round)})`; c.fillRect((i * w) / 6, h - H, w / 6 + 1, H); }); c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.strokeRect(x - R, y - R, R * 2, R * 2);
      },
      weave() {
        black(); const [x, y] = spot(), s = cell;
        for (const upright of [false, true]) for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
          if (((i + j) % 2 === 0) !== upright) continue; const X = (i + 0.5) * s, Y = (j + 0.5) * s, g = Math.exp(-((X - x) ** 2 + (Y - y) ** 2) / 5200), k = (j * GX + i) * 4, px = X + (X - x) * g * 0.75, py = Y + (Y - y) * g * 0.75 + g * 10;
          c.fillStyle = rgb(k); if (upright) c.fillRect(px - s * 0.33, py - s * 0.85, s * 0.66, s * 1.7); else c.fillRect(px - s * 0.85, py - s * 0.33, s * 1.7, s * 0.66);
          c.fillStyle = "rgba(0,0,0,0.28)"; if (upright) c.fillRect(px + s * 0.15, py - s * 0.85, s * 0.18, s * 1.7); else c.fillRect(px - s * 0.85, py + s * 0.15, s * 1.7, s * 0.18);
        }
      },
      beams() {
        black(); const [x] = spot(), n = 5; c.save(); c.beginPath(); for (let i = 0; i < n; i++) { if (Math.floor(t * 4) % n === i) continue; const ax = ((i + 0.5) * w) / n, to = near ? x + (i - 2) * 34 : ax + Math.sin(t * 1.4 + i * 0.9) * w * 0.24; c.moveTo(ax - 3, 14); c.lineTo(ax + 3, 14); c.lineTo(to + w * 0.1, h); c.lineTo(to - w * 0.1, h); c.closePath(); } c.clip(); cover(c); c.restore();
        c.fillStyle = "#fff"; for (let i = 0; i < n; i++) c.fillRect(((i + 0.5) * w) / n - 9, 4, 18, 9); c.fillRect(0, 7, w, 2);
      },
      // seen from above: a room, its lamps and what each of them covers
      plan() {
        black(); c.strokeStyle = "rgba(255,255,255,0.22)"; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 12; i++) { c.moveTo((i * w) / 12 + 0.5, 0); c.lineTo((i * w) / 12 + 0.5, h); c.moveTo(0, (i * h) / 10 + 0.5); c.lineTo(w, (i * h) / 10 + 0.5); } c.stroke();
        if (near) { const l = lamps.reduce((a, b) => (Math.hypot(a.x * w - mx, a.y * h - my) < Math.hypot(b.x * w - mx, b.y * h - my) ? a : b)); l.x += (mx / w - l.x) * 0.2; l.y += (my / h - l.y) * 0.2; }
        c.save(); c.beginPath(); lamps.forEach((l, i) => { const r = w * (0.11 + 0.03 * Math.sin(t * 1.3 + i)); c.moveTo(l.x * w + r, l.y * h); c.arc(l.x * w, l.y * h, r, 0, 6.3); }); c.clip(); cover(c); c.restore();
        c.strokeStyle = "#fff"; c.fillStyle = "#000"; c.beginPath(); c.moveTo(w * 0.06, h * 0.27); c.lineTo(w * 0.94, h * 0.27); c.moveTo(w * 0.06, h * 0.73); c.lineTo(w * 0.94, h * 0.73); c.stroke(); lamps.forEach((l) => { c.fillRect(l.x * w - 6, l.y * h - 6, 12, 12); c.strokeRect(l.x * w - 5.5, l.y * h - 5.5, 11, 11); });
      },
      decks() { black(); const s = near ? (mx / w - 0.5) * 90 : 26; wave(h * 0.29, h * 0.2, s); wave(h * 0.71, h * 0.2, 26); c.fillStyle = "#fff"; c.fillRect(w / 2 - 1, h * 0.05, 2, h * 0.9); },
      radio() { black(); const n = 32, s = w / n; for (let i = 0; i < n; i++) { const k = at((i + 0.5) * s, h * 0.5), a = light(at((i + 0.5) * s, (0.5 + 0.4 * Math.sin(t * 3 + i * 0.7)) * h)) * (near ? 0.4 + 0.9 * Math.exp(-((i * s - mx) ** 2) / 9000) : 1), m = Math.round(a * 24); c.fillStyle = rgb(k); for (let j = 0; j < m; j++) c.fillRect(i * s + 1, h - (j + 1) * (h / 25), s - 2, h / 25 - 2); } },
      web() {
        black(); const [x, y] = spot(), P = stars.map(([a, b], i) => [a * w + Math.sin(t * 0.8 + i) * 6, b * h + Math.cos(t * 0.7 + i * 2) * 6]), reach = near ? 190 : 90 + ((t * 60) % 420); c.lineWidth = 1;
        P.forEach((p, i) => { if (Math.hypot(p[0] - x, p[1] - y) > reach) return; P.map((q, j) => [Math.hypot(q[0] - p[0], q[1] - p[1]), j]).filter((q) => q[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, 4).forEach(([, j]) => { c.strokeStyle = rgb(at(p[0], p[1])); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(P[j][0], P[j][1]); c.stroke(); }); });
        P.forEach((p) => { const k = at(p[0], p[1]), r = 3 + light(k) * 11; c.fillStyle = rgb(k); c.fillRect(p[0] - r, p[1] - r / 2, r * 2, r); });
      },
      notes() {
        cover(c); dim(0.45); const [x, y] = spot(); c.lineWidth = 1.5; [[0.1, 0.12], [0.56, 0.08], [0.3, 0.52], [0.68, 0.56]].forEach(([a, b], i) => {
          const s = w * 0.23, X = a * w + (x - w / 2) * 0.05 * (i + 1), Y = b * h + (y - h / 2) * 0.05 * (4 - i), k = at(X + s / 2, Y + s / 2); c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(X + s, Y + s / 2); c.bezierCurveTo(X + s + 50, Y + s / 2, x - 50, y, x, y); c.stroke();
          c.fillStyle = `rgb(${[0, 1, 2].map((q) => Math.round(150 + d[k + q] * 0.41))})`; c.fillRect(X, Y, s, s); c.strokeStyle = "rgba(0,0,0,0.7)"; c.beginPath(); for (let r = 0; r < 5; r++) { const len = s * (r === 4 ? 0.4 : 0.76 - ((i + r) % 3) * 0.08); for (let q = 0; q <= len; q += 3) { const yy = Y + s * 0.2 + r * s * 0.15 + Math.sin(q * 0.9 + i + r * 2) * 2.2; if (q) c.lineTo(X + s * 0.1 + q, yy); else c.moveTo(X + s * 0.1, yy); } } c.stroke();
        }); c.fillStyle = "#fff"; c.fillRect(x - 16, y - 9, 32, 18);
      },
      upscale() { cover(c); const x = near ? mx : w * (0.5 + 0.42 * Math.sin(t * 0.9)); c.save(); c.beginPath(); c.rect(0, 0, x, h); c.clip(); c.imageSmoothingEnabled = false; c.drawImage(tiny.canvas, 0, 0, w, h); c.restore(); c.imageSmoothingEnabled = true; c.fillStyle = "#fff"; c.fillRect(x - 1, 0, 2, h); },
    };
    function frame(now: number) {
      raf = calm ? 0 : requestAnimationFrame(frame); if (!seen || document.hidden || now - last < 30 || vid.readyState < 2) return; t += Math.min(0.1, (now - last) / 1000); last = now;
      cover(tiny, GX, GY); d = tiny.getImageData(0, 0, GX, GY).data as Uint8ClampedArray<ArrayBuffer>; const k = trick.current; tricks[k](k !== was); was = k; vx *= 0.85; vy *= 0.85;
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); }; go(); vid.addEventListener("loadeddata", go, { signal: off.signal });
    cv.addEventListener("pointermove", (e) => { const b = cv.getBoundingClientRect(), x = ((e.clientX - b.x) / b.width) * w, y = ((e.clientY - b.y) / b.height) * h; if (near) { vx += (x - mx) * 0.4; vy += (y - my) * 0.4; } mx = x; my = y; near = true; busy.current = true; }, { signal: off.signal });
    cv.addEventListener("pointerleave", () => { near = false; busy.current = false; }, { signal: off.signal });
    const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) vid.play().catch(() => {}); else vid.pause(); }); eye.observe(cv);
    return () => { off.abort(); eye.disconnect(); cancelAnimationFrame(raf); vid.pause(); vid.removeAttribute("src"); vid.load(); };
  }, [clip]);

  const groups = [...new Set(tools.map((t) => t.group))];
  return (
    <div className="bench">
      <div className="bench-list" onPointerLeave={() => { busy.current = false; }}>
        {groups.map((g) => (
          <section key={g}>
            <h2>{g}</h2>
            <ul className="work-rows tool-rows">
              {tools.map((t, i) => t.group === g && (
                <li key={t.name} className={i === on ? "on" : undefined} onPointerEnter={() => { busy.current = true; choose(i); }} onFocus={() => choose(i)}>{t.row}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <figure className="bench-picture">
        <canvas ref={canvas} aria-hidden />
        <figcaption>{tools[on].name}</figcaption>
      </figure>
    </div>
  );
}
