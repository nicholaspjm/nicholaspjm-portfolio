"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import type { DeskTool } from "./tool-desk";

/**
 * Three other ways to lay the tools out, each after one of the maps: a diagram
 * of tools and what they are for, slime mould growing from one to the next, and
 * a ring. All are drawn on the same sheet, W by H.
 */
const W = 600, H = 660, f = (n: number) => n.toFixed(1);
interface View { tools: DeskTool[]; on: number | null; point(i: number | null): void }

/** What is pointed at, a tool or a word, and the tools it lights. */
function useWord({ tools, on, point }: View) {
  const [word, setWord] = useState<string | null>(null), words = useMemo(() => [...new Set(tools.flatMap((t) => t.uses))], [tools]);
  const lit = word ? new Set(tools.flatMap((t, i) => (t.uses.includes(word) ? [i] : []))) : on === null ? null : new Set([on]);
  const over = (w: string | null) => { setWord(w); if (w) point(null); };
  return { words, word, over, lit, near: word ? new Set([word]) : on === null ? null : new Set(tools[on].uses) };
}

export function ToolDiagram(v: View) {
  const { tools, point } = v, { words, over, lit, near } = useWord(v);
  const { at, mid } = useMemo(() => {
    // down both sides, a little out of line, with the words between them level with what they join
    const half = Math.ceil(tools.length / 2), step = H / half, size = tools.map((t) => (t.picture ? [Math.min(148, 88 * t.shape), Math.min(148, 88 * t.shape) / t.shape] : [t.name.length * 7 + 18, 26]));
    const order = tools.map((_, i) => i).sort((a, b) => words.indexOf(tools[a].uses[0]) - words.indexOf(tools[b].uses[0])), at: number[][] = [];
    order.forEach((i, n) => { const right = n % 2, row = n >> 1, [w, h] = size[i], push = [0, 34, 12][(row + right) % 3], x = right ? W - w / 2 - push - 1 : w / 2 + push + 1; at[i] = [x, step * (row + 0.5) + (right ? 8 : -8), w, h]; });
    const level = words.map((w) => { const l = tools.flatMap((t, i) => (t.uses.includes(w) ? [at[i][1]] : [])); return { w, y: l.reduce((a, b) => a + b, 0) / l.length }; }).sort((a, b) => a.y - b.y);
    return { at, mid: Object.fromEntries(level.map(({ w }, i) => [w, [W / 2 + (i % 2 ? 26 : -26), 54 + (i * (H - 108)) / Math.max(1, level.length - 1)]])) as Record<string, number[]> };
  }, [tools, words]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={lit ? "busy" : undefined}>
      {tools.map((t, i) => t.uses.map((u) => { const [x, y, w] = at[i], [X, Y] = mid[u], s = x < W / 2 ? 1 : -1, a = x + (s * w) / 2, b = X - s * (u.length * 3.4 + 8), m = (a + b) / 2; return <path key={t.name + u} className={lit?.has(i) && near?.has(u) ? "j on" : "j"} d={`M${f(a)},${f(y)}C${f(m)},${f(y)} ${f(m)},${f(Y)} ${f(b)},${f(Y)}`} />; }))}
      {words.map((u) => { const [x, y] = mid[u], w = u.length * 6.9 + 16; return <g key={u} className={near?.has(u) ? "word on" : "word"} onPointerEnter={() => over(u)} onPointerLeave={() => over(null)}><rect x={f(x - w / 2)} y={f(y - 11)} width={f(w)} height="22" /><text x={f(x)} y={f(y + 4.5)}>{u}</text></g>; })}
      {tools.map((t, i) => { const [x, y, w, h] = at[i]; return (
        <g key={t.name} data-id={t.name} className={lit?.has(i) ? "tool on" : "tool"} onPointerEnter={() => { over(null); point(i); }} onPointerLeave={() => point(null)}>
          {t.picture && <image href={t.picture} x={f(x - w / 2)} y={f(y - h / 2)} width={f(w)} height={f(h)} preserveAspectRatio="xMidYMid slice" />}
          <rect className="edge" x={f(x - w / 2)} y={f(y - h / 2)} width={f(w)} height={f(h)} />
          <text x={f(x)} y={f(t.picture ? y + h / 2 + 14 : y + 4.5)}>{t.name}</text>
        </g>
      ); })}
    </svg>
  );
}

export function ToolRing(v: View) {
  const { tools, on, point } = v, { words, word, over, lit, near } = useWord(v), [turn, setTurn] = useState(0), rest = !lit;
  // left alone, it goes round the ones there are pictures of
  useEffect(() => { if (!rest || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const t = setInterval(() => { if (!document.hidden) setTurn((n) => n + 1); }, 2600); return () => clearInterval(t); }, [rest]);
  const seen = tools.flatMap((t, i) => (t.picture ? [i] : [])), now = on ?? (word ? tools.findIndex((t) => t.picture && t.uses.includes(word)) : seen[turn % seen.length]), show = rest ? new Set([now]) : lit!, said = rest ? new Set(tools[now].uses) : near!;
  const cx = W / 2, cy = H / 2, r = 176, all = [...words.map((w) => ({ w, i: -1 })), ...tools.map((_, i) => ({ w: "", i }))], n = all.length;
  const spot = (k: number) => { const t = (0.5 - words.length / 2 / n + (k + 0.5) / n) * 2 * Math.PI; return { x: cx + Math.cos(t) * r, y: cy + Math.sin(t) * r, deg: (t * 180) / Math.PI, left: Math.cos(t) < 0 }; };
  const p = now >= 0 ? tools[now] : null, pw = p ? Math.min(230, 170 * p.shape) : 0;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="busy">
      {tools.map((t, i) => t.uses.map((u) => { const a = spot(words.length + i), b = spot(words.indexOf(u)), c = 0.62; return <path key={t.name + u} className={show.has(i) && said.has(u) ? "j on" : "j"} d={`M${f(a.x)},${f(a.y)}C${f(a.x + (cx - a.x) * c)},${f(a.y + (cy - a.y) * c)} ${f(b.x + (cx - b.x) * c)},${f(b.y + (cy - b.y) * c)} ${f(b.x)},${f(b.y)}`} />; }))}
      {p?.picture && <image key={p.name} className="show" href={p.picture} x={f(cx - pw / 2)} y={f(cy - pw / p.shape / 2)} width={f(pw)} height={f(pw / p.shape)} preserveAspectRatio="xMidYMid slice" />}
      {all.map(({ w, i }, k) => { const { x, y, deg, left } = spot(k), a = (deg * Math.PI) / 180, X = x + Math.cos(a) * 8, Y = y + Math.sin(a) * 8, name = w || tools[i].name, len = name.length * 8 + 12, lights = w ? said.has(w) : show.has(i); return (
        <g key={name} data-id={w ? undefined : name} className={`${w ? "word" : "tool"} round${lights ? " on" : ""}`} transform={`rotate(${f(left ? deg + 180 : deg)} ${f(X)} ${f(Y)})`} onPointerEnter={() => { if (w) over(w); else { over(null); point(i); } }} onPointerLeave={() => { over(null); point(null); }}>
          <rect className="hit" x={f(left ? X - len : X - 4)} y={f(Y - 11)} width={len} height="22" /><text x={f(X)} y={f(Y + 4.5)} style={{ textAnchor: left ? "end" : "start" }}>{name}</text>
        </g>
      ); })}
    </svg>
  );
}

/** Where each stands on the mould's sheet, three to a line. */
const STAND = [[0.17, 0.11], [0.52, 0.08], [0.84, 0.14], [0.13, 0.36], [0.47, 0.33], [0.83, 0.4], [0.2, 0.62], [0.54, 0.58], [0.85, 0.66], [0.14, 0.88], [0.48, 0.84], [0.82, 0.91]];

export function ToolMould({ tools, on, point }: View) {
  const canvas = useRef<HTMLCanvasElement>(null), from = useRef<(i: number | null) => void>(() => {});
  // the ones with pictures and the ones without take turns, so neither gathers in one place
  const stand = useMemo(() => { const a = tools.flatMap((t, i) => (t.picture ? [i] : [])), b = tools.flatMap((t, i) => (t.picture ? [] : [i])), out: number[][] = []; STAND.forEach((s, k) => { const i = (k % 3 === 1 && b.length) || !a.length ? b.shift() : a.shift(); if (i !== undefined) out[i] = s; }); return out; }, [tools]);
  useEffect(() => {
    const cv = canvas.current!, c = cv.getContext("2d")!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches; let raf = 0, stop = () => {};
    function grow() {
      cancelAnimationFrame(raf); const w = cv.parentElement!.clientWidth, h = cv.parentElement!.clientHeight; if (w < 50) return; const gw = (cv.width = w >> 1), gh = (cv.height = h >> 1);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      // ground to grow over: points out of line, and the ways from each to the ones about it
      const cell = 13, nx = Math.ceil(gw / cell), ny = Math.ceil(gh / cell), P = Array.from({ length: nx * ny }, (_, i) => [((i % nx) + 0.12 + rnd() * 0.76) * cell, (((i / nx) | 0) + 0.12 + rnd() * 0.76) * cell]), E: { a: number; b: number; len: number; cost: number; use: number }[] = [], next: number[][] = P.map(() => []);
      P.forEach((p, a) => { const x = a % nx, y = (a / nx) | 0; for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const X = x + dx, Y = y + dy; if (X < 0 || X >= nx || Y >= ny) continue; const b = Y * nx + X, len = Math.hypot(p[0] - P[b][0], p[1] - P[b][1]); next[a].push(E.length); next[b].push(E.length); E.push({ a, b, len, cost: len * (0.5 + rnd() * 1.5), use: 0 }); } });
      const home = stand.map(([x, y]) => { let n = 0, d = Infinity; P.forEach((p, i) => { const g = Math.hypot(p[0] - x * gw, p[1] - y * gh); if (g < d) { d = g; n = i; } }); return n; });
      const walk = (start: number, cost: (e: (typeof E)[number]) => number) => { const far = P.map(() => Infinity), via = P.map(() => -1), open = new Set([start]); far[start] = 0; while (open.size) { let n = -1; for (const o of open) if (n < 0 || far[o] < far[n]) n = o; open.delete(n); for (const k of next[n]) { const e = E[k], g = far[n] + cost(e), o = e.a === n ? e.b : e.a; if (g < far[o]) { far[o] = g; via[o] = k; open.add(o); } } } return { far, via }; };
      // a way that is used is easier to use again, which is what thickens a few of them
      for (const s of home) { const { via } = walk(s, (e) => e.cost); const near = home.filter((o) => o !== s).sort((a, b) => Math.hypot(P[a][0] - P[s][0], P[a][1] - P[s][1]) - Math.hypot(P[b][0] - P[s][0], P[b][1] - P[s][1])).slice(0, 4); for (const o of near) for (let n = o; n !== s; ) { const e = E[via[n]]; e.use++; e.cost *= 0.8; n = e.a === n ? e.b : e.a; } }
      const veins = E.filter((e) => e.use), S = gw * gh, tone = new Float32Array(S), whose = new Int16Array(S).fill(-1), part = new Float32Array(S);
      veins.forEach((e, k) => { const [ax, ay] = P[e.a], [bx, by] = P[e.b], wide = 0.3 + Math.sqrt(e.use) * 0.36, R = 15; for (let y = Math.max(0, (Math.min(ay, by) - R) | 0); y < Math.min(gh, Math.max(ay, by) + R); y++) for (let x = Math.max(0, (Math.min(ax, bx) - R) | 0); x < Math.min(gw, Math.max(ax, bx) + R); x++) { const u = x + 3 * Math.sin(y * 0.17) + 1.6 * Math.sin(y * 0.41 + x * 0.13), q = y + 3 * Math.sin(x * 0.15 + 2) + 1.6 * Math.sin(x * 0.37 + y * 0.11), t = Math.max(0, Math.min(1, ((u - ax) * (bx - ax) + (q - ay) * (by - ay)) / (e.len * e.len))), d = Math.hypot(u - ax - (bx - ax) * t, q - ay - (by - ay) * t), v = d < wide ? 1.2 : Math.max(0, 0.2 * (1 - (d - wide) / 7)), i = y * gw + x; if (v > tone[i]) { tone[i] = v; whose[i] = k; part[i] = t; } } });
      const cost = (e: (typeof E)[number]) => (e.use ? e.len : 1e6), img = c.createImageData(gw, gh), ink = getComputedStyle(cv).color.match(/\d+/g)!.map(Number);
      let far = walk(home[4 % home.length], cost).far, age = calm ? 1e5 : 0, first = true, focus = false;
      const step = () => {
        age += first ? 3.2 : 8; const d = img.data; d.fill(0);
        for (let i = 0; i < S; i++) { const k = whose[i]; if (k < 0) continue; const e = veins[k], g = far[e.a] + (far[e.b] - far[e.a]) * part[i], here = g < age; if (first && !here) continue; const v = tone[i] * (focus ? (here && g < 120 ? 1.5 : 0.45) : 0.85), x = i % gw, y = (i / gw) | 0; if (v > (52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1)) % 1) { d[i * 4] = ink[0]; d[i * 4 + 1] = ink[1]; d[i * 4 + 2] = ink[2]; d[i * 4 + 3] = 255; } }
        c.putImageData(img, 0, 0); if (age > 420) first = false; raf = age < 420 ? requestAnimationFrame(step) : 0;
      };
      from.current = (i) => { focus = i !== null; if (i !== null) far = walk(home[i], cost).far; age = calm || i === null ? 1e5 : 0; first = false; cancelAnimationFrame(raf); raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    let was = 0, t: ReturnType<typeof setTimeout> | undefined; const sized = new ResizeObserver(() => { const w = cv.parentElement!.clientWidth; if (w === was) return; clearTimeout(t); t = setTimeout(grow, was ? 160 : 0); was = w; }), theme = new MutationObserver(grow);
    sized.observe(cv.parentElement!); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); stop = () => { sized.disconnect(); theme.disconnect(); clearTimeout(t); cancelAnimationFrame(raf); };
    return () => { stop(); from.current = () => {}; };
  }, [stand]);
  const begun = useRef(false);
  useEffect(() => { if (on === null && !begun.current) return; begun.current = true; from.current(on); }, [on]);
  return (
    <div className="mould">
      <canvas ref={canvas} />
      {tools.map((t, i) => stand[i] && (
        <div key={t.name} data-id={t.name} className={`${t.picture ? "" : "plain"}${i === on ? " on" : ""}`} style={{ left: `${stand[i][0] * 100}%`, top: `${stand[i][1] * 100}%`, width: t.picture ? `${Math.min(25, 15 * t.shape)}%` : undefined }} onPointerEnter={() => point(i)} onPointerLeave={() => point(null)}>
          {t.picture && <img src={t.picture} alt="" style={{ aspectRatio: t.shape }} />}
          <span>{t.name}</span>
        </div>
      ))}
    </div>
  );
}
