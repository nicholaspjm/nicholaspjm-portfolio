"use client";

import { useEffect, useRef } from "react";
import { calm, grain, inks, play } from "./phone-index";

/** Slime mould on an empty page. It gathers where a finger is, and spreads out again after. */
export function PhoneMould() {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const e = root.current!, cv = canvas.current!, c = cv.getContext("2d")!, PX = 2, M = 3000, x = new Float32Array(M), y = new Float32Array(M), a = new Float32Array(M); let w = 0, h = 0, S = 0, T = new Float32Array(0), U = T, noise = T, img: ImageData, born = 0, looked = -1e4, ink = [0, 0, 255], hand: { x: number; y: number } | null = null;
    const size = () => { const W = Math.ceil(e.clientWidth / PX), H = Math.ceil(e.clientHeight / PX); if (W < 25 || (W === w && Math.abs(H - h) < 2)) return; w = W; h = H; S = w * h; cv.width = w; cv.height = h; T = new Float32Array(S); U = new Float32Array(S); noise = new Float32Array(S); for (let i = 0; i < S; i++) noise[i] = 0.05 + 0.95 * grain(i % w, (i / w) | 0); img = c.createImageData(w, h); born = 0; for (let i = 0; i < M; i++) { a[i] = Math.random() * 6.283; const r = Math.sqrt(Math.random()) * 5; x[i] = w / 2 + Math.cos(a[i]) * r; y[i] = h * 0.52 + Math.sin(a[i]) * r; } if (calm()) { for (let i = 0; i < 700; i++) step(); draw(); } };
    const see = (X: number, Y: number) => { X |= 0; Y |= 0; return X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1 ? -9 : full(T[Y * w + X]); };
    // it is drawn to where others have been, but not to a vein that is already full
    const full = (t: number) => (t < 0.5 ? t : 0.5 - (t - 0.5) * 3);
    const feed = (X: number, Y: number, much: number) => { for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) { const p = (X | 0) + i, q = (Y | 0) + j; if (p > 0 && q > 0 && p < w - 1 && q < h - 1 && i * i + j * j < 50) T[q * w + p] = Math.max(T[q * w + p], much); } };
    function step() {
      born = Math.min(M, born + 9); if (hand) feed(hand.x, hand.y, 0.5);
      for (let i = 0; i < born; i++) {
        let g = a[i]; const X = x[i], Y = y[i];
        if (hand) { const dx = hand.x - X, dy = hand.y - Y, d = Math.hypot(dx, dy); if (d > 6 && d < 95) { let t = Math.atan2(dy, dx) - g; t = Math.atan2(Math.sin(t), Math.cos(t)); g += t * 0.14 * (1 - d / 95); } }
        const f = see(X + Math.cos(g) * 7, Y + Math.sin(g) * 7), l = see(X + Math.cos(g - 0.45) * 7, Y + Math.sin(g - 0.45) * 7), r = see(X + Math.cos(g + 0.45) * 7, Y + Math.sin(g + 0.45) * 7); if (f < l && f < r) g += Math.random() < 0.5 ? -0.4 : 0.4; else if (f < l || f < r) g += l > r ? -0.4 : 0.4; g += (Math.random() - 0.5) * 0.12;
        const p = X + Math.cos(g), q = Y + Math.sin(g); if (p < 1 || q < 1 || p >= w - 1 || q >= h - 1) { a[i] = Math.atan2(h / 2 - Y, w / 2 - X) + (Math.random() - 0.5) * 2; continue; } x[i] = p; y[i] = q; a[i] = g; const k = (q | 0) * w + (p | 0); T[k] += 0.22;
      }
      for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; U[k] = (T[k] * 0.68 + (T[k - 1] + T[k + 1] + T[k - w] + T[k + w]) * 0.08) * 0.92; } [T, U] = [U, T];
    }
    function draw() { const d = img.data; for (let i = 0; i < S; i++) { const j = i * 4; if (T[i] * 1.15 > noise[i]) { d[j] = ink[0]; d[j + 1] = ink[1]; d[j + 2] = ink[2]; d[j + 3] = 255; } else d[j + 3] = 0; } c.putImageData(img, 0, 0); }
    const sized = new ResizeObserver(size); sized.observe(e); size();
    const stop = play(e, (_, now) => { if (!w || calm()) return; if (now - looked > 700) { looked = now; ink = inks(cv).ink; } step(); step(); draw(); }, (X, Y, first) => { hand = { x: X / PX, y: Y / PX }; if (first) for (let i = 0; i < 90; i++) { const n = (Math.random() * born) | 0; x[n] = hand.x + (Math.random() - 0.5) * 8; y[n] = hand.y + (Math.random() - 0.5) * 8; } }, () => { hand = null; });
    return () => { stop(); sized.disconnect(); };
  }, []);
  return <div className="piece" ref={root}><canvas ref={canvas} aria-hidden /></div>;
}
