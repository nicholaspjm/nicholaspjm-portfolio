"use client";

import { useEffect, useRef } from "react";
import { calm, inks, play } from "./phone-index";

/** Fine lines across an empty page. They give under a finger, and ring when they are let go. */
export function PhoneStrings() {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const e = root.current!, cv = canvas.current!, c = cv.getContext("2d")!, N = 41, K = 72, still = calm(); const y = new Float32Array(N * K), v = new Float32Array(N * K); let W = 0, H = 0, D = 1, ink = "", looked = -1e4, hand: { x: number; y: number; vy: number } | null = null, quiet = 1.4, turn = 0;
    const size = () => { const a = e.clientWidth, b = e.clientHeight; if (a < 50 || (a === W && Math.abs(b - H) < 2)) return; W = a; H = b; D = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); draw(); };
    const home = (n: number) => ((n + 1) / (N + 1)) * H;
    // drawn aside at one place, then let go
    const pluck = (n: number, at: number, by: number) => { for (let i = 1; i < K - 1; i++) { const u = i / (K - 1); y[n * K + i] += by * (u < at ? u / at : (1 - u) / (1 - at)); } };
    function step(dt: number) {
      const q = dt / 6;
      for (let r = 0; r < 6; r++) for (let n = 0; n < N; n++) {
        const o = n * K, base = home(n), stiff = 30000 + n * 420;
        for (let i = 1; i < K - 1; i++) v[o + i] += ((y[o + i - 1] + y[o + i + 1] - 2 * y[o + i]) * stiff - v[o + i] * 1.5) * q;
        for (let i = 1; i < K - 1; i++) y[o + i] += v[o + i] * q;
        if (hand) for (let i = 1; i < K - 1; i++) { const dx = (i / (K - 1)) * W - hand.x, dy = base + y[o + i] - hand.y, R = 46, d2 = dx * dx + dy * dy; if (d2 < R * R) { const out = Math.sqrt(R * R - dx * dx), side = base > hand.y ? 1 : -1, to = hand.y + side * out - base; y[o + i] += (to - y[o + i]) * 0.3; v[o + i] *= 0.6; } }
      }
    }
    function draw() { ink ||= `rgb(${inks(cv).ink})`; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.strokeStyle = ink; c.lineWidth = 0.9; c.beginPath(); for (let n = 0; n < N; n++) { const b = home(n); c.moveTo(0, b); for (let i = 1; i < K; i++) c.lineTo((i / (K - 1)) * W, b + y[n * K + i]); } c.stroke(); }
    const sized = new ResizeObserver(size); sized.observe(e); size();
    const stop = play(e, (dt, now) => {
      if (!W) return; if (now - looked > 700) { looked = now; ink = `rgb(${inks(cv).ink})`; }
      // left alone, something runs through it now and then
      if (!still && !hand && (quiet -= dt) < 0) { quiet = 3.2; turn++; const m = 6 + ((turn * 17) % (N - 12)); for (let n = -5; n <= 5; n++) pluck(m + n, 0.2 + ((turn * 0.37) % 0.6), 30 * Math.exp((-n * n) / 7) * (turn % 2 ? 1 : -1)); }
      step(dt); draw();
    }, (x, Y, first) => { hand = { x, y: Y, vy: first ? 0 : Y - (hand?.y ?? Y) }; quiet = 4; }, () => { hand = null; quiet = 4; });
    return () => { stop(); sized.disconnect(); };
  }, []);
  return <div className="piece" ref={root}><canvas ref={canvas} aria-hidden /></div>;
}
