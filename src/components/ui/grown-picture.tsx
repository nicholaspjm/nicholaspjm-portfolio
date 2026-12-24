"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

/**
 * A picture of the work, grown by slime mould. Walkers burst out from one point
 * and the picture develops wherever they have been, over the one before it. The
 * pointer is food: it opens a hole, veins run to it, and the picture closes over
 * when it leaves. A press grows the next picture from that spot, and one left
 * alone grows the next by itself.
 */
export function GrownPicture({ pictures }: { pictures: { src: string; name: string; href: string }[] }) {
  const canvas = useRef<HTMLCanvasElement>(null), [now, setNow] = useState(0);
  useEffect(() => {
    const cv = canvas.current!, c = cv.getContext("2d")!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches, off = new AbortController(), signal = off.signal;
    const PX = 2, w = Math.round(cv.clientWidth / PX), h = Math.round(cv.clientHeight / PX), S = w * h; if (w < 20 || h < 20) return;
    cv.width = w; cv.height = h;
    let T = new Float32Array(S), U = new Float32Array(S), light = new Float32Array(S), first = true;
    const seen = new Float32Array(S), before = new Float32Array(S);
    const M = Math.min(5200, Math.round(S / 14)), px = new Float32Array(M), py = new Float32Array(M), pa = new Float32Array(M), grain = new Float32Array(S), img = c.createImageData(w, h), d = img.data;
    // the even grain the slime mould map is drawn with
    for (let i = 0; i < S; i++) grain[i] = 0.02 + 0.96 * ((52.9829189 * ((0.06711056 * (i % w) + 0.00583715 * ((i / w) | 0)) % 1)) % 1);
    let raf = 0, at = 0, age = 0, near = false, mx = -99, my = -99, last = 0, dead = false, rest: ReturnType<typeof setTimeout> | undefined, inView = true;

    /** How light each part is. Most of these were taken in the dark, so each part is
     *  mostly given its place among all the others, and the picture uses every tone. */
    async function load(n: number) {
      const im = new Image(); im.src = pictures[n].src; await im.decode();
      const o = document.createElement("canvas"); o.width = w; o.height = h; const x = o.getContext("2d", { willReadFrequently: true })!, k = Math.max(w / im.naturalWidth, h / im.naturalHeight);
      x.drawImage(im, (w - im.naturalWidth * k) / 2, (h - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
      const q = x.getImageData(0, 0, w, h).data, l = new Float32Array(S); for (let i = 0; i < S; i++) l[i] = q[i * 4] * 0.4 + q[i * 4 + 1] * 0.45 + q[i * 4 + 2] * 0.15;
      const order = l.slice().sort(), lo = order[(S * 0.03) | 0], hi = order[(S * 0.985) | 0]; for (let i = 0; i < S; i++) { let a = 0, b = S; while (a < b) { const m = (a + b) >> 1; if (order[m] < l[i]) a = m + 1; else b = m; } l[i] = 0.3 * Math.max(0, Math.min(1, (l[i] - lo) / (hi - lo || 1))) + 0.7 * (a / S) ** 1.15; }
      return l;
    }
    function burst(x: number, y: number) { age = 0; seen.fill(0); T.fill(0); for (let i = 0; i < M; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 5; px[i] = x + Math.cos(a) * r; py[i] = y + Math.sin(a) * r; pa[i] = a; } }
    const see = (x: number, y: number) => { x |= 0; y |= 0; return x < 1 || y < 1 || x >= w - 1 || y >= h - 1 ? -1 : T[y * w + x]; };
    function step() {
      age++;
      for (let i = 0; i < M; i++) {
        let a = pa[i]; const x = px[i], y = py[i], m = see(x + Math.cos(a) * 6, y + Math.sin(a) * 6), l = see(x + Math.cos(a - 0.5) * 6, y + Math.sin(a - 0.5) * 6), r = see(x + Math.cos(a + 0.5) * 6, y + Math.sin(a + 0.5) * 6);
        if (m < l || m < r) a += l > r ? -0.45 : 0.45; a += (Math.random() - 0.5) * 0.3;
        if (near) { const ux = mx - x, uy = my - y, g = ux * ux + uy * uy; if (g < 9000 && g > 30) { const t = Math.sin(Math.atan2(uy, ux) - a); a += t * (g < 2500 ? 0.22 : 0.1); } }
        const X = x + Math.cos(a), Y = y + Math.sin(a); if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) { pa[i] = Math.random() * 6.283; continue; }
        px[i] = X; py[i] = Y; pa[i] = a; const q = (Y | 0) * w + (X | 0); if (T[q] < 3) T[q] += 0.35;
      }
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x; U[i] = (T[i] * 0.6 + (T[i - 1] + T[i + 1] + T[i - w] + T[i + w]) * 0.1) * 0.9;
        // what has been walked over develops, and spreads a little by itself
        const s = seen[i]; if (s < 1) seen[i] = Math.min(1, s + T[i] * 0.05 + (seen[i - 1] + seen[i + 1] + seen[i - w] + seen[i + w] > (age < 150 ? 2.4 : 1.3) ? 0.05 : 0));
        if (near) { const g = (x - mx) ** 2 + (y - my) ** 2; if (g < 700) { seen[i] *= g < 420 ? 0.72 : 0.9; before[i] = dark ? 0 : 1; } }
      }
      [T, U] = [U, T];
    }
    let dark = false, ink = [0, 0, 0];
    const colour = () => { dark = document.documentElement.dataset.theme === "dark"; ink = getComputedStyle(cv).color.match(/\d+/g)!.map(Number); for (let i = 0; i < S; i++) { d[i * 4] = ink[0]; d[i * 4 + 1] = ink[1]; d[i * 4 + 2] = ink[2]; } };
    // the walkers show as veins until the picture has come up through them
    function show() { for (let i = 0; i < S; i++) { const s = seen[i], v = (dark ? light[i] : 1 - light[i]) * s + (1 - s) * Math.max(T[i] * 0.6, first ? 0 : (dark ? before[i] : 1 - before[i]) * (1 - Math.min(1, T[i]))); d[i * 4 + 3] = v > grain[i] ? 255 : 0; } c.putImageData(img, 0, 0); }
    async function next(n: number, x: number, y: number) { const l = await load(n).catch(() => null); if (!l || dead) return; clearTimeout(rest); for (let i = 0; i < S; i++) before[i] = seen[i] > 0.5 ? light[i] : dark ? 0 : 1; if (seen.some((s) => s > 0.5)) first = false; light = l; at = n; setNow(n); colour(); if (calm) { seen.fill(1); show(); return; } burst(x, y); if (!raf) raf = requestAnimationFrame(tick); }
    function tick(t: number) {
      raf = requestAnimationFrame(tick); if (document.hidden || t - last < 15) return; last = t;
      // grown and left alone, it rests
      if (age > 700 && !near && !seen.some((s, i) => s < 0.98 && i % w > 1 && i % w < w - 2 && i > 2 * w && i < S - 2 * w)) { cancelAnimationFrame(raf); raf = 0; const on = () => { if (inView && !document.hidden) next((at + 1) % pictures.length, w * (0.15 + Math.random() * 0.7), h * (0.15 + Math.random() * 0.7)); else rest = setTimeout(on, 3000); }; clearTimeout(rest); rest = setTimeout(on, 6000); return; }
      step(); show();
    }
    const spot = (e: PointerEvent | MouseEvent) => { const b = cv.getBoundingClientRect(); return [((e.clientX - b.x) / b.width) * w, ((e.clientY - b.y) / b.height) * h]; };
    cv.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse" || calm) return; near = true; clearTimeout(rest); [mx, my] = spot(e); if (!raf) raf = requestAnimationFrame(tick); }, { signal });
    cv.addEventListener("pointerleave", () => { near = false; }, { signal });
    cv.parentElement!.addEventListener("click", (e) => { const [x, y] = e.detail ? spot(e) : [w / 2, h / 2]; next((at + 1) % pictures.length, x, y); }, { signal });
    const theme = new MutationObserver(() => { colour(); show(); }); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const eye = new IntersectionObserver(([e]) => { inView = e.isIntersecting; }); eye.observe(cv);
    next(0, w * 0.5, h * 0.55);
    return () => { dead = true; clearTimeout(rest); eye.disconnect(); off.abort(); theme.disconnect(); cancelAnimationFrame(raf); };
  }, [pictures]);
  return (
    <figure className="grown">
      <button type="button" aria-label="Show another picture"><canvas ref={canvas} aria-hidden /></button>
      <figcaption><Link href={pictures[now].href}>{pictures[now].name}</Link></figcaption>
    </figure>
  );
}
