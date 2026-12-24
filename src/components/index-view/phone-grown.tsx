"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { calm, type PhoneShelf } from "./phone-index";
import { WorkLink } from "./work-link";

/**
 * One work at a time, filling the screen. A press grows the next one over it
 * from under the finger, the way slime mould covers ground: the veins go ahead
 * and the picture comes up behind them. Drawn back to the right, the one before.
 */
export function PhoneGrown({ shelves }: { shelves: PhoneShelf[] }) {
  const works = useMemo(() => shelves.flatMap((s) => s.works).filter((w) => w.pic), [shelves]);
  const canvas = useRef<HTMLCanvasElement>(null), turn = useRef<(by: number, x: number, y: number) => void>(() => {}), [on, setOn] = useState(0), w = works[on];
  useEffect(() => {
    const cv = canvas.current!, c = cv.getContext("2d")!, still = calm(), cache = new Map<number, Promise<HTMLImageElement>>();
    const PX = 2, mask = document.createElement("canvas"), m = mask.getContext("2d")!, vein = document.createElement("canvas"), v = vein.getContext("2d")!, over = document.createElement("canvas"), o = over.getContext("2d")!;
    let W = 0, H = 0, D = 1, w = 0, h = 0, S = 0, at = 0, now: HTMLImageElement | null = null, next: HTMLImageElement | null = null, raf = 0, dead = false, timer: ReturnType<typeof setTimeout> | undefined, queue = 0, age = 0;
    let T = new Float32Array(0), U = T, seen = T, grain = T, mi: ImageData, vi: ImageData; const M = 1500, px = new Float32Array(M), py = new Float32Array(M), pa = new Float32Array(M);
    const get = (i: number) => { let p = cache.get(i); if (!p) { const x = works[i], im = new Image(); im.src = (D > 1 ? x.set.split(", ").at(-1)!.split(" ")[0] : x.pic!); p = im.decode().then(() => im); cache.set(i, p); if (cache.size > 7) cache.delete(cache.keys().next().value!); } return p; };
    const put = (to: CanvasRenderingContext2D, im: HTMLImageElement, whole?: boolean) => { const k = (whole ? Math.min : Math.max)(cv.width / im.naturalWidth, cv.height / im.naturalHeight), a = im.naturalWidth * k, b = im.naturalHeight * k; if (whole) { to.fillStyle = getComputedStyle(cv).backgroundColor; to.fillRect(0, 0, cv.width, cv.height); } to.drawImage(im, (cv.width - a) / 2, (cv.height - b) / 2, a, b); };
    const rest = () => { clearTimeout(timer); if (!still) timer = setTimeout(() => { if (document.hidden || scrollY > H * 0.5) return rest(); turn.current(1, W * (0.15 + Math.random() * 0.7), H * (0.15 + Math.random() * 0.6)); }, 5200); };
    const see = (x: number, y: number) => { x |= 0; y |= 0; return x < 1 || y < 1 || x >= w - 1 || y >= h - 1 ? -1 : T[y * w + x]; };
    function step() {
      age++;
      for (let i = 0; i < M; i++) {
        let a = pa[i]; const x = px[i], y = py[i], f = see(x + Math.cos(a) * 7, y + Math.sin(a) * 7), l = see(x + Math.cos(a - 0.5) * 7, y + Math.sin(a - 0.5) * 7), r = see(x + Math.cos(a + 0.5) * 7, y + Math.sin(a + 0.5) * 7);
        if (f < l || f < r) a += l > r ? -0.5 : 0.5; a += (Math.random() - 0.5) * 0.5;
        const X = x + Math.cos(a) * 1.5, Y = y + Math.sin(a) * 1.5; if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) { pa[i] = Math.random() * 6.283; continue; }
        px[i] = X; py[i] = Y; pa[i] = a; const q = (Y | 0) * w + (X | 0); if (T[q] < 3) T[q] += 0.8;
      }
      // the veins get well ahead before the ground between them fills
      const near = age < 170 ? 3.1 : age < 230 ? 2.2 : 1.1;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; U[i] = (T[i] * 0.6 + (T[i - 1] + T[i + 1] + T[i - w] + T[i + w]) * 0.1) * 0.93; const s = seen[i]; if (s < 1) seen[i] = Math.min(1, s + T[i] * 0.03 + (seen[i - 1] + seen[i + 1] + seen[i - w] + seen[i + w] > near ? 0.09 : 0)); }
      [T, U] = [U, T];
    }
    function tick() {
      raf = 0; if (dead || !now) return; if (next) { for (let n = 0; n < 3; n++) step(); }
      c.globalCompositeOperation = "source-over"; put(c, now, works[at].whole);
      if (next) {
        const a = mi.data, b = vi.data; let left = 0;
        for (let i = 0; i < S; i++) { const s = seen[i], edge = i % w < 2 || i % w > w - 3 || i < 2 * w || i > S - 2 * w; if (s < 0.96 && !edge) left++; const show = s > grain[i] || (edge && age > 240); a[i * 4 + 3] = show ? 255 : 0; b[i * 4 + 3] = !show && T[i] > 0.16 + grain[i] * 0.3 ? 255 : 0; }
        m.putImageData(mi, 0, 0); v.putImageData(vi, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, over.width, over.height); put(o, next, works[(at + by + works.length) % works.length].whole); o.globalCompositeOperation = "destination-in"; o.imageSmoothingEnabled = false; o.drawImage(mask, 0, 0, w * PX * D, h * PX * D);
        c.drawImage(over, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(vein, 0, 0, w * PX * D, h * PX * D); c.imageSmoothingEnabled = true;
        if (left < S * 0.004 || age > 700) { now = next; next = null; at = (at + by + works.length) % works.length; put(c, now, works[at].whole); get((at + 1) % works.length).catch(() => {}); if (queue) { const q = queue; queue = 0; turn.current(q, W * Math.random(), H * Math.random()); } else rest(); return; }
        raf = requestAnimationFrame(tick);
      }
    }
    let by = 1, busy = false;
    turn.current = async (d, x, y) => {
      if (next || busy) { queue = d; return; } clearTimeout(timer); busy = true; const to = (at + d + works.length) % works.length, im = await get(to).catch(() => null); busy = false; if (!im || dead) return; by = d; setOn(to);
      if (still || !now) { now = im; at = to; put(c, im, works[at].whole); return; }
      next = im; age = 0; T.fill(0); seen.fill(0); for (let i = 0; i < M; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 7; px[i] = x / PX + Math.cos(a) * r; py[i] = y / PX + Math.sin(a) * r; pa[i] = a; } raf = requestAnimationFrame(tick);
    };
    const size = () => {
      const a = cv.clientWidth, b = cv.clientHeight; if (a < 50 || (a === W && Math.abs(b - H) < 90)) return; W = a; H = b; D = Math.min(2, devicePixelRatio || 1); for (const x of [cv, over]) { x.width = Math.round(W * D); x.height = Math.round(H * D); } w = Math.ceil(W / PX); h = Math.ceil(H / PX); S = w * h;
      for (const x of [mask, vein]) { x.width = w; x.height = h; } T = new Float32Array(S); U = new Float32Array(S); seen = new Float32Array(S); grain = new Float32Array(S); for (let i = 0; i < S; i++) grain[i] = 0.04 + 0.92 * ((52.9829189 * ((0.06711056 * (i % w) + 0.00583715 * ((i / w) | 0)) % 1)) % 1);
      mi = m.createImageData(w, h); vi = v.createImageData(w, h); const ink = getComputedStyle(cv).color.match(/\d+/g)!.map(Number); for (let i = 0; i < S; i++) { vi.data[i * 4] = ink[0]; vi.data[i * 4 + 1] = ink[1]; vi.data[i * 4 + 2] = ink[2]; } next = null; if (now) put(c, now, works[at].whole);
    };
    const sized = new ResizeObserver(size); sized.observe(cv); size();
    get(0).then((im) => { if (dead || now) return; now = im; put(c, im, works[0].whole); get(1).catch(() => {}); rest(); }).catch(() => {});
    return () => { dead = true; sized.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [works]);
  const from = useRef<{ x: number; y: number } | null>(null);
  return (
    <div className="as-grown">
      <div className="pg">
        <canvas ref={canvas} role="button" aria-label="Show another work" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); turn.current(1, 150, 200); } }}
          onPointerDown={(e) => { from.current = { x: e.clientX, y: e.clientY }; }}
          onPointerUp={(e) => { const a = from.current, b = e.currentTarget.getBoundingClientRect(); from.current = null; if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) return; turn.current(dx > 40 ? -1 : 1, e.clientX - b.x, e.clientY - b.y); }}
          onPointerCancel={() => { from.current = null; }} />
        <p className="said" aria-live="polite"><WorkLink href={w.url} data-id={w.id}>{w.name}</WorkLink><br /><i>{w.about}</i></p>
      </div>
      {shelves.map((s) => <section key={s.short}><h2>{s.title}</h2>{s.works.map((x) => <WorkLink key={x.id} className="row" data-id={x.id} href={x.url}>{x.name}</WorkLink>)}</section>)}
    </div>
  );
}
