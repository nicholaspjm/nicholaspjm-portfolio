"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { calm, Said, shots, type PhoneWork } from "./phone-index";

/** An empty page. A picture drops and bounces and leaves itself behind, and a finger throws the next. */
export function PhoneFall({ works: all }: { works: PhoneWork[] }) {
  const works = useMemo(() => all.filter((w) => w.pic), [all]), canvas = useRef<HTMLCanvasElement>(null), [on, setOn] = useState(0);
  useEffect(() => {
    const cv = canvas.current!, c = cv.getContext("2d")!, still = calm(), get = shots(works); let W = 0, H = 0, D = 1, raf = 0, dead = false, n = Math.max(0, works.findIndex((w) => w.id === "murph")), last = 0, timer: ReturnType<typeof setTimeout> | undefined, turn = 0;
    interface Card { face: HTMLCanvasElement; w: number; h: number; x: number; y: number; vx: number; vy: number; sx: number; sy: number }
    let card: Card | null = null, held: { x: number; y: number; t: number; vx: number; vy: number } | null = null;
    const stamp = (k: Card, x: number, y: number) => c.drawImage(k.face, x * D, y * D);
    // left behind at even steps along the way it went
    const trail = (k: Card) => { let d = Math.hypot(k.x - k.sx, k.y - k.sy); while (d > 7) { k.sx += ((k.x - k.sx) / d) * 7; k.sy += ((k.y - k.sy) / d) * 7; stamp(k, k.sx, k.sy); d = Math.hypot(k.x - k.sx, k.y - k.sy); } };
    const make = async (x: number, y: number, vx: number) => {
      const mine = ++turn, i = n++ % works.length, im = await get(i).catch(() => null); if (!im || dead || mine !== turn || !W) return; get(i + 1).catch(() => {}); get(i + 2).catch(() => {});
      const s = works[i].shape, a = Math.min(W * W * 0.085, W * H * 0.05), w = Math.min(W * 0.62, Math.sqrt(a * s)), h = w / s, face = document.createElement("canvas"); face.width = Math.round(w * D); face.height = Math.round(h * D);
      const f = face.getContext("2d")!; f.drawImage(im, 0, 0, face.width, face.height); f.strokeStyle = getComputedStyle(document.body).backgroundColor; f.lineWidth = D; f.strokeRect(D / 2, D / 2, face.width - D, face.height - D);
      const px = x - w / 2, py = held ? y - h / 2 : y - h; card = { face, w, h, x: px, y: py, vx, vy: 0, sx: px, sy: py }; setOn(i); if (still) { card.y = Math.max(0, Math.min(H - h, y - h / 2)); stamp(card, card.x, card.y); card = null; return; }
      stamp(card, px, py); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    const drop = () => { clearTimeout(timer); if (document.hidden) { timer = setTimeout(drop, 1000); return; } const left = n % 2 === 0; make(W * (left ? 0.2 + Math.random() * 0.15 : 0.65 + Math.random() * 0.15), 0, (left ? 1 : -1) * (70 + Math.random() * 70)); };
    const tick = (now: number) => {
      raf = 0; const k = card; if (!k || dead) return; const dt = Math.min(0.034, (now - last) / 1000); last = now;
      if (held) { k.x = held.x - k.w / 2; k.y = held.y - k.h / 2; }
      else {
        for (let j = 0; j < 3; j++) { const q = dt / 3; k.vy += 1500 * q; k.x += k.vx * q; k.y += k.vy * q; if (k.y > H - k.h) { k.y = H - k.h; k.vy *= -0.76; if (Math.abs(k.vy) < 60) k.vy = 0; k.vx *= 0.97; } if (k.y < 0 && k.vy < 0) { k.y = 0; k.vy *= -0.5; } if ((k.x < 0 && k.vx < 0) || (k.x > W - k.w && k.vx > 0)) k.vx *= -0.85; trail(k); }
        if (!k.vy && k.y >= H - k.h - 0.5) { k.vx *= 1 - 3 * dt; if (Math.abs(k.vx) < 14) { stamp(k, k.x, k.y); card = null; if (!still) timer = setTimeout(drop, 1500); return; } }
      }
      trail(k); raf = requestAnimationFrame(tick);
    };
    const at = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const down = (e: PointerEvent) => { clearTimeout(timer); if (card) stamp(card, card.x, card.y); card = null; const p = at(e); held = { ...p, t: e.timeStamp, vx: 0, vy: 0 }; try { cv.setPointerCapture(e.pointerId); } catch {} make(p.x, p.y, 0); };
    const move = (e: PointerEvent) => { if (!held) return; const p = at(e), dt = Math.max(0.004, (e.timeStamp - held.t) / 1000); held = { ...p, t: e.timeStamp, vx: held.vx * 0.5 + ((p.x - held.x) / dt) * 0.5, vy: held.vy * 0.5 + ((p.y - held.y) / dt) * 0.5 }; };
    const up = (e: PointerEvent) => { if (!held) return; const h = held, quick = e.timeStamp - h.t < 80; held = null; if (card) { const cut = (v: number) => Math.max(-1500, Math.min(1500, v)); card.vx = quick ? cut(h.vx) : 0; card.vy = quick ? cut(h.vy) : 0; if (Math.abs(card.vx) < 40) card.vx = (h.x < W / 2 ? 1 : -1) * 90; } };
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w < 50 || (w === W && Math.abs(h - H) < 90)) return; const first = !W; W = w; H = h; D = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); card = null; clearTimeout(timer); timer = setTimeout(drop, first ? 250 : 600); };
    const sized = new ResizeObserver(size); sized.observe(cv); size();
    return () => { dead = true; sized.disconnect(); clearTimeout(timer); cancelAnimationFrame(raf); cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); };
  }, [works]);
  return <div className="as-fall one"><canvas ref={canvas} aria-hidden /><Said w={works[on]} /></div>;
}
