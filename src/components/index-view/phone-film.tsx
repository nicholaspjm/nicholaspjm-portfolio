"use client";

import { useEffect, useRef, useState } from "react";
import { calm, grain, inks, play, saving, type PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

/** The films it goes through: short ones that read well with only two colours. */
const REEL = ["forgotten", "ftc25", "threadtour", "thread", "ryozenji"], STAY = 9;

/** Films of the work in one colour, dithered as they play. Where it is touched it is in full colour, for a while. */
export function PhoneFilm({ works }: { works: PhoneWork[] }) {
  const [reel] = useState(() => REEL.map((id) => works.find((w) => w.id === id)!).filter((w) => w?.clip && w.pic)), root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), [on, setOn] = useState(0);
  useEffect(() => {
    const e = root.current!, cv = canvas.current!, c = cv.getContext("2d")!, small = document.createElement("canvas"), s = small.getContext("2d", { willReadFrequently: true })!, bits = document.createElement("canvas"), b = bits.getContext("2d")!, PX = 2, stills = saving() || calm();
    let W = 0, H = 0, D = 1, w = 0, h = 0, S = 0, heat = new Float32Array(0), noise = heat, img: ImageData, at = 0, age = 0, touched = false, wait = 0, lo = 0, mid = 0.4, hi = 1, ready = false, shown: HTMLImageElement | HTMLVideoElement | null = null; const count = new Uint32Array(64);
    const film = document.createElement("video"); film.muted = film.playsInline = film.loop = true; film.setAttribute("muted", ""); film.setAttribute("playsinline", "");
    const still = new Image(); still.onload = () => { if (!ready) shown = still; };
    const load = (i: number) => { at = i; age = 0; ready = false; still.src = reel[i].pic!; if (!stills) { film.src = reel[i].clip!; film.play().catch(() => {}); } setOn(i); };
    film.onplaying = () => { ready = true; shown = film; };
    const size = () => { const a = e.clientWidth, z = e.clientHeight; if (a < 50 || (a === W && Math.abs(z - H) < 2)) return; W = a; H = z; D = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); w = Math.ceil(W / PX); h = Math.ceil(H / PX); S = w * h; for (const x of [small, bits]) { x.width = w; x.height = h; } heat = new Float32Array(S); noise = new Float32Array(S); for (let i = 0; i < S; i++) noise[i] = 0.02 + 0.96 * grain(i % w, (i / w) | 0); img = b.createImageData(w, h); };
    const sized = new ResizeObserver(size); sized.observe(e); size();
    const warm = (x: number, y: number, r: number, to: number) => { const X = x / PX, Y = y / PX, R = r / PX; for (let j = Math.max(0, (Y - R) | 0); j < Math.min(h, Y + R); j++) for (let i = Math.max(0, (X - R) | 0); i < Math.min(w, X + R); i++) { const v = to * Math.min(1, (1 - Math.hypot(i - X, j - Y) / R) * 1.9), k = j * w + i; if (v > heat[k]) heat[k] = v; } };
    const cover = (to: CanvasRenderingContext2D, a: number, z: number) => { const v = shown!, vw = v === film ? film.videoWidth : still.naturalWidth, vh = v === film ? film.videoHeight : still.naturalHeight; if (!vw) return false; const k = Math.max(a / vw, z / vh); to.drawImage(v, (a - vw * k) / 2, (z - vh * k) / 2, vw * k, vh * k); return true; };
    let colours = inks(cv), looked = 0;
    const frame = (dt: number, now: number) => {
      age += dt; wait += dt; if (age > STAY && !stills) { load((at + 1) % reel.length); } if (wait < 0.03 || !shown || !W) return; const gone = wait; wait = 0;
      if (now - looked > 700) { looked = now; colours = inks(cv); }
      // until someone touches it, the colour goes about on its own
      if (!touched && !stills) warm(W * (0.5 + 0.3 * Math.sin(now / 2100)), H * (0.5 + 0.27 * Math.sin(now / 1500 + 1)), W * 0.2, 1);
      if (!cover(s, w, h)) return; const d = s.getImageData(0, 0, w, h).data, o = img.data, { ink, paper } = colours, cool = gone * 0.55;
      // the light is evened out, so that a dark room and a bright field both read
      count.fill(0); for (let i = 0; i < S; i += 5) count[(d[i * 4] * 0.3 + d[i * 4 + 1] * 0.55 + d[i * 4 + 2] * 0.15) >> 2]++; const n = S / 5, part = (q: number) => { let a = 0; for (let i = 0; i < 64; i++) { a += count[i]; if (a > n * q) return i / 63; } return 1; }, ease = age < 0.3 ? 1 : 0.08;
      lo += (part(0.04) - lo) * ease; mid += (part(0.55) - mid) * ease; hi += (part(0.985) - hi) * ease; const span = Math.max(0.12, hi - lo), m = Math.max(0.05, Math.min(0.9, (mid - lo) / span)), gamma = Math.max(0.5, Math.min(1.5, Math.log(0.36) / Math.log(m)));
      for (let i = 0; i < S; i++) { const g = noise[i], j = i * 4; if (heat[i] > 0) heat[i] -= cool; if (heat[i] > g) { o[j + 3] = 0; continue; } const l = Math.max(0, ((d[j] * 0.3 + d[j + 1] * 0.55 + d[j + 2] * 0.15) / 255 - lo) / span), q = Math.pow(l, gamma) > g ? paper : ink; o[j] = q[0]; o[j + 1] = q[1]; o[j + 2] = q[2]; o[j + 3] = 255; }
      b.putImageData(img, 0, 0); c.imageSmoothingEnabled = true; cover(c, cv.width, cv.height); c.imageSmoothingEnabled = false; c.drawImage(bits, 0, 0, w * PX * D, h * PX * D);
    };
    let px = 0, py = 0;
    const stop = play(e, frame, (x, y, first) => { touched = true; if (first) { px = x; py = y; } const n = Math.ceil(Math.hypot(x - px, y - py) / 14) || 1; for (let i = 1; i <= n; i++) warm(px + ((x - px) * i) / n, py + ((y - py) * i) / n, W * 0.24, 1.7); px = x; py = y; });
    if (e.offsetParent) load(0); return () => { stop(); sized.disconnect(); film.onplaying = null; film.pause(); film.removeAttribute("src"); film.load(); };
  }, [reel]);
  const w = reel[on];
  return <><div className="piece" ref={root}><canvas ref={canvas} aria-hidden /></div><p className="said"><WorkLink href={w.url} data-id={w.id}>{w.name}</WorkLink></p></>;
}
