"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { calm, films, type PhoneShelf } from "./phone-index";
import { WorkLink } from "./work-link";

const f = (n: number) => n.toFixed(1);

/**
 * All of the work on one screen: the names down the left, the pictures pressed
 * into a stack down the right, and a line from each to each. A thumb drawn down
 * the names opens the pictures as it passes; a tap on the one that is open goes
 * to it.
 */
export function PhoneFigure({ shelves }: { shelves: PhoneShelf[] }) {
  const root = useRef<HTMLDivElement>(null), aim = useRef<(i: number, now?: boolean) => void>(() => {}), [on, setOn] = useState(0);
  const { works, cuts } = useMemo(() => { const cuts = new Set<number>(); let n = 0; for (const s of shelves) { if (n) cuts.add(n); n += s.works.length; } return { works: shelves.flatMap((s) => s.works), cuts }; }, [shelves]);
  const [seen, setSeen] = useState(() => new Set([0, 1]));
  const choose = (i: number) => { setOn(i); setSeen((s) => (s.has(i) && s.has(i + 1) ? s : new Set([...s, i, i + 1, i - 1]))); aim.current(i); };

  useEffect(() => {
    const e = root.current!, names = [...e.querySelectorAll<HTMLElement>(".nm")], pics = [...e.querySelectorAll<HTMLElement>(".pc")], lines = [...e.querySelectorAll<SVGPathElement>("path")], N = names.length, still = calm();
    let W = 0, H = 0, X = 0, at = 0, raf = 0, last = 0; const h = new Float32Array(N), r = new Float32Array(N), wantH = new Float32Array(N), wantR = new Float32Array(N), wide = new Float32Array(N);
    // how much room each name has and how far each picture is open
    const plan = () => {
      const gap = 7, room = H - cuts.size * gap, open = Math.min(H * 0.5, (W - X) / Math.max(0.68, Math.min(1.12, works[at].pic ? works[at].shape : 1.12))); let sum = 0;
      for (let i = 0; i < N; i++) { const d = i - at; wantR[i] = 1 + 0.95 * Math.exp((-d * d) / 0.5) + 0.28 * Math.exp((-d * d) / 9); sum += wantR[i]; } const line = (H - cuts.size * gap) / sum;
      for (let i = 0; i < N; i++) { wantR[i] *= line; wantH[i] = i === at ? open : (room - open) / (N - 1); }
    };
    const draw = () => {
      let y = 0, z = 0;
      for (let i = 0; i < N; i++) {
        if (cuts.has(i)) { y += 7; z += 7; } const a = y + r[i] / 2, b = z + h[i] / 2; names[i].style.transform = `translateY(${f(a - 13)}px)`; pics[i].style.transform = `translateY(${f(z)}px)`; pics[i].style.height = f(h[i]) + "px";
        const im = pics[i].firstElementChild as HTMLElement | null; if (im?.tagName === "SPAN") im.style.opacity = f(clamp((h[i] - 12) / 30)); const x = wide[i] + 5, m = (x + X) / 2; lines[i].setAttribute("d", `M${f(x)},${f(a)}C${f(m)},${f(a)} ${f(m)},${f(b)} ${f(X - 3)},${f(b)}`); y += r[i]; z += h[i];
      }
    };
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    const tick = (t: number) => { const k = 1 - Math.exp((-Math.min(50, t - last) / 1000) * 22); last = t; let more = false; for (let i = 0; i < N; i++) { const a = wantH[i] - h[i], b = wantR[i] - r[i]; if (Math.abs(a) + Math.abs(b) > 0.12) { h[i] += a * k; r[i] += b * k; more = true; } else { h[i] = wantH[i]; r[i] = wantR[i]; } } draw(); raf = more ? requestAnimationFrame(tick) : 0; };
    aim.current = (i, now) => { at = i; plan(); if (now || still) { h.set(wantH); r.set(wantR); draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const size = () => { const w = e.clientWidth, t = e.clientHeight; if (w < 50 || (w === W && Math.abs(t - H) < 2)) return; W = w; H = t; X = 0; e.style.setProperty("--fs", Math.min(13.5, (H / (N + 5)) * 0.98).toFixed(1) + "px"); names.forEach((n, i) => { wide[i] = (n.firstElementChild as HTMLElement).offsetWidth; }); X = Math.round(Math.min(w * 0.55, Math.max(...wide) + 34)); e.style.setProperty("--x", X + "px"); aim.current(at, true); };
    const sized = new ResizeObserver(size); sized.observe(e); size(); document.fonts?.ready.then(() => { W = 0; size(); });
    return () => { sized.disconnect(); cancelAnimationFrame(raf); };
  }, [works, cuts]);
  useEffect(() => films(root.current!), [on]);

  // the thumb: whichever name is level with it, until it lifts
  const drag = useRef<{ was: number; moved: boolean } | null>(null);
  const under = (y: number) => { const l = [...root.current!.querySelectorAll<HTMLElement>(".nm")]; let n = 0, d = Infinity; l.forEach((e, i) => { const b = e.getBoundingClientRect(), g = Math.abs((b.top + b.bottom) / 2 - y); if (g < d) { d = g; n = i; } }); return n; };
  const w = works[on];
  return (
    <div className="as-figure">
      <div className="pf" ref={root}>
        <svg aria-hidden>{works.map((x, i) => <path key={x.id} className={i === on ? "on" : undefined} />)}</svg>
        <div className="nms"
          onPointerDown={(e) => { drag.current = { was: on, moved: false }; choose(under(e.clientY)); try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} }}
          onPointerMove={(e) => { if (!drag.current) return; const i = under(e.clientY); if (i !== on) { drag.current.moved = true; choose(i); } }}
          onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d && !d.moved && d.was === on && under(e.clientY) === on) root.current!.querySelectorAll<HTMLElement>(".nm a")[on].click(); }}
          onPointerCancel={() => { drag.current = null; }}>
          {works.map((x, i) => <div key={x.id} className={i === on ? "nm on" : "nm"}><WorkLink href={x.url} data-id={x.id} onFocus={() => choose(i)} onClick={(e) => { if (e.isTrusted && e.detail) e.preventDefault(); }} draggable={false}>{x.short}</WorkLink></div>)}
        </div>
        <div className="pcs">
          {works.map((x, i) => (
            <WorkLink key={x.id} href={x.url} data-id={x.id} className="pc" tabIndex={-1} aria-hidden style={x.strip ? { backgroundImage: `url("${x.strip}")` } : undefined} onClick={(e) => { if (i !== on) { e.preventDefault(); choose(i); } }}>
              {x.pic && seen.has(i) && <span data-clip={i === on ? x.clip ?? undefined : undefined}><img src={x.pic} srcSet={x.set} sizes="54vw" alt="" decoding="async" /></span>}
            </WorkLink>
          ))}
        </div>
      </div>
      <p className="said"><WorkLink href={w.url} data-id={w.id}>{w.name}</WorkLink><i>{w.about}</i><span>{w.text}</span></p>
    </div>
  );
}
