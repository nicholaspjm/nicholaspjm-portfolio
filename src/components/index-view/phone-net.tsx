"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { whenSmall, type PhoneWord, type PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

/** Four ways for it to work, to compare before one is chosen. */
export const NETS = ["trunk", "swipe", "opens", "follows"] as const;
type Net = (typeof NETS)[number];

/** What someone would come for, in two rows across the top. */
const SECTIONS: [id: string, name: string][] = [["tours", "Tour visuals"], ["festivals", "Festival visuals"], ["music-videos", "Music video visuals"], ["installations", "Installations"], ["live-sets", "Audiovisual performance"], ["generative-art", "Generative art"], ["software", "Software"]];
/** Shown until a section is asked for. */
const SELECTED = "xx nin a326 hybrid a7x organica ryozenji nike chadstone cuecue murph meredith odetari patchplot".split(" ");

interface Wire { word: string; work: string }
/** In the page's own numbers, from the corner of the whole figure. */
interface At { l: number; r: number; t: number; b: number; x: number; y: number }
type Draw = (from: Record<string, At>, to: Record<string, At>, wires: Wire[], W: number) => string[];
const n = (v: number) => v.toFixed(1);

/** Below every word, so that a line from the first row is clear of the second before it bends. */
const foot = (from: Record<string, At>) => Math.max(...Object.values(from).map((a) => a.b)) + 2;
/** Hanging from the words to the top of each picture; those out of sight are left at the side they went off. */
const hang: Draw = (from, to, wires, W) => { const y = foot(from), seen: Record<string, number> = {}; return wires.map((w) => { const a = from[w.word], b = to[w.work], X = Math.max(-24, Math.min(W + 24, b.x)) + (seen[w.work] = (seen[w.work] ?? -6) + 6), Y = b.t - 3, m = (Y - y) * 0.55; return `M${n(a.x)},${n(a.b)}V${n(y)}C${n(a.x)},${n(y + m)} ${n(X)},${n(Y - m)} ${n(X)},${n(Y)}`; }); };
/** Gathered into one trunk between two columns, each leaving it at its own picture; whichever leaves first is on the outside. */
const trunk: Draw = (from, to, wires, W) => {
  const mid = W / 2, base = foot(from), top = Math.min(...Object.values(to).map((b) => b.t)) - 8, m = (top - base) * 0.6, out: string[] = [];
  for (const left of [true, false]) {
    const mine = wires.map((w, i) => ({ w, i })).filter(({ w }) => to[w.work].x < mid === left).sort((p, q) => to[p.w.work].t - to[q.w.work].t || (from[p.w.word].x - from[q.w.word].x) * (left ? 1 : -1)), gap = Math.min(2.4, 15 / Math.max(1, mine.length)), seen: Record<string, number> = {};
    mine.forEach(({ w, i }, k) => {
      const a = from[w.word], b = to[w.work], g = mid + (left ? -1 : 1) * (16.5 - k * gap), y = b.y + (seen[w.work] = (seen[w.work] ?? -5) + 5), side = left ? b.r + 2 : b.l - 2;
      out[i] = `M${n(a.x)},${n(a.b)}V${n(base)}C${n(a.x)},${n(base + m)} ${n(g)},${n(top - m)} ${n(g)},${n(top)}V${n(Math.max(top, y - 14))}Q${n(g)},${n(y)} ${n(side)},${n(y)}`;
    });
  }
  return out;
};
/** From words standing at the left, level until past the longest of them, then across to the side of each picture. */
const across: Draw = (from, to, wires) => { const past = Math.max(...Object.values(from).map((a) => a.r)); return wires.map((w) => { const a = from[w.word], b = to[w.work], X = b.l - 3, m = (X - past) * 0.62; return `M${n(a.r)},${n(a.y)}H${n(past)}C${n(past + m)},${n(a.y)} ${n(X - m)},${n(b.y)} ${n(X)},${n(b.y)}`; }); };
/** From words in a list, wired: out into the margin, along it, across above the pictures on a level of its own, and down into each. */
const wired: Draw = (from, to, wires, W) => {
  const words = Object.keys(from), r = 5;
  return wires.map((w) => {
    const a = from[w.word], b = to[w.work], k = words.indexOf(w.word), above = a.y < b.t, g = 3 + (above ? k : words.length - k) * 1.5, y = b.t - 9 - (words.length - k) * 5, X = Math.max(-20, Math.min(W + 20, b.x + (k - 3) * 6)), s = a.y < y ? 1 : -1;
    // its pictures have all gone off to the left, and there is nothing to go down to
    if (X < g + 12) return `M${n(a.l)},${n(a.y)}H${n(g + r)}`;
    return `M${n(a.l)},${n(a.y)}H${n(g + r)}Q${n(g)},${n(a.y)} ${n(g)},${n(a.y + r * s)}V${n(y - r * s)}Q${n(g)},${n(y)} ${n(g + r)},${n(y)}H${n(X - r)}Q${n(X)},${n(y)} ${n(X)},${n(y + r)}V${n(b.t - 3)}`;
  });
};
const DRAWN: Record<Net, Draw> = { trunk, swipe: hang, opens: wired, follows: across };

/** Keeps the lines joined to whatever they join, however it moves. */
function useWires(root: RefObject<HTMLDivElement | null>, wires: Wire[], draw: Draw, key: string) {
  const again = useRef<(ms?: number) => void>(() => {});
  useEffect(() => whenSmall(() => {
    const box = root.current!, svg = box.querySelector("svg.wires")!; let raf = 0, until = 0;
    const spots = (attr: string, o: DOMRect) => Object.fromEntries([...box.querySelectorAll<HTMLElement>(`[${attr}]`)].map((e): [string, At] => { const b = e.getBoundingClientRect(); return [e.getAttribute(attr)!, { l: b.left - o.left, r: b.right - o.left, t: b.top - o.top, b: b.bottom - o.top, x: (b.left + b.right) / 2 - o.left, y: (b.top + b.bottom) / 2 - o.top }]; }));
    const put = () => { const o = box.getBoundingClientRect(), from = spots("data-word", o), to = spots("data-pic", o), d = draw(from, to, wires, o.width); [...svg.children].forEach((p, i) => { if (d[i]) p.setAttribute("d", d[i]); }); };
    const tick = () => { put(); raf = performance.now() < until ? requestAnimationFrame(tick) : 0; };
    again.current = (ms = 0) => { until = Math.max(until, performance.now() + ms); if (!raf) raf = requestAnimationFrame(tick); };
    put(); const moved = () => again.current(), o = new ResizeObserver(() => again.current(60)); o.observe(box);
    addEventListener("scroll", moved, { passive: true, capture: true });
    return () => { cancelAnimationFrame(raf); o.disconnect(); removeEventListener("scroll", moved, { capture: true }); again.current = () => {}; };
  }), [root, wires, draw, key]);
  return again;
}

function Card({ w, style, wide }: { w: PhoneWork; style?: CSSProperties; wide: string }) {
  return (
    <WorkLink href={w.url} data-id={w.id} className="card" style={style}>
      <span className="shot" data-pic={w.id} data-clip={w.clip ?? undefined}><img src={w.pic!} srcSet={w.set} sizes={wide} alt="" loading="lazy" decoding="async" draggable={false} /></span>
      <b>{w.name}</b><i>{w.what}, {w.year}</i>
    </WorkLink>
  );
}

/**
 * The desktop's index thought out again for a phone: the few sections most
 * people come for, lines from them to some chosen projects, and after that the
 * plain list. Pressing a section brings in its own projects, lines and all;
 * pressing it again goes back to the chosen ones.
 */
export function PhoneNet({ net, works, words, see, cut }: { net: Net; works: PhoneWork[]; words: PhoneWord[]; see(w: PhoneWord | null): void; cut(w: PhoneWord | null): void }) {
  const root = useRef<HTMLDivElement>(null), strip = useRef<HTMLDivElement>(null), [on, setOn] = useState<string | null>(null), [cur, setCur] = useState(SELECTED[0]);
  const sections = useMemo(() => SECTIONS.map(([id, name]) => ({ id, name, word: words.find((w) => w.id === id)! })), [words]), open = sections.find((s) => s.id === on);
  const shown = useMemo(() => (open ? open.word.works : SELECTED).map((id) => works.find((w) => w.id === id)!).filter((w) => w.pic), [open, works]);
  const wires = useMemo(() => shown.flatMap((w) => sections.filter((s) => s.word.works.includes(w.id)).map((s) => ({ word: s.id, work: w.id }))), [shown, sections]);
  const key = on ?? "selected", again = useWires(root, wires, DRAWN[net], key), sideways = net === "swipe" || net === "opens";

  // whichever picture is being looked at has its lines dark
  useEffect(() => whenSmall(() => {
    const look = () => {
      const pics = [...root.current!.querySelectorAll<HTMLElement>("[data-pic]")], s = strip.current?.getBoundingClientRect(), mid = sideways && s ? s.left + s.width * (net === "swipe" ? 0.5 : 0.3) : innerHeight * 0.42;
      let best = "", d = Infinity; for (const e of pics) { const b = e.getBoundingClientRect(), k = sideways ? Math.abs((b.left + b.right) / 2 - mid) : Math.abs((b.top + b.bottom) / 2 - mid) + (net === "trunk" ? Math.abs(b.left) * 0.01 : 0); if (k < d) { d = k; best = e.dataset.pic!; } }
      if (best) setCur(best);
    };
    look(); addEventListener("scroll", look, { passive: true, capture: true }); return () => removeEventListener("scroll", look, { capture: true });
  }), [net, sideways, key]);

  const press = useCallback((id: string | null) => {
    const next = id === on ? null : id; setOn(next); cut(next ? words.find((w) => w.id === next)! : null); if (strip.current) strip.current.scrollLeft = 0;
    // the pictures standing beside the sections start again from the first of them
    if (net === "follows") { const b = root.current!.getBoundingClientRect(); if (b.top < 0) scrollBy({ top: b.top - 8, behavior: "instant" }); }
  }, [on, cut, words, net]);
  useEffect(() => { again.current(700); }, [key, again]);

  const lit = (id: string) => (open ? id === on : wires.some((w) => w.work === cur && w.word === id));
  const word = (s: { id: string; name: string }) => <button type="button" key={s.id} data-word={s.id} aria-pressed={s.id === on} className={lit(s.id) ? "lit" : undefined} onClick={() => press(s.id)}>{s.name}</button>;
  const lines = <svg className="wires" aria-hidden key={`${net} ${key}`}>{wires.map((w) => <path key={`${w.word}>${w.work}`} pathLength={1} className={w.work === cur && (!open || w.word === on) ? "on" : undefined} />)}</svg>;
  const more = <p className="all">{open ? <button type="button" onClick={() => see(open.word)}>All {open.word.works.length} in {open.name.toLowerCase()}</button> : <button type="button" onClick={() => see(null)}>All {works.length} projects</button>}</p>;
  const cards = (wide: string) => shown.map((w) => <Card key={w.id} w={w} wide={wide} style={{ "--shape": net === "follows" ? Math.max(0.8, Math.min(1.5, w.shape)) : net === "swipe" ? 1.2 : 1.35 } as CSSProperties} />);

  if (net === "opens") {
    const run = <div className="strip" ref={strip} key={key}>{cards("60vw")}</div>;
    return (
      <div className="net opens" ref={root}>
        {lines}
        <ul>
          <li className={open ? "" : "open"}><p><button type="button" aria-pressed={!open} onClick={() => press(null)}>Selected</button></p>{!open && run}</li>
          {sections.map((s) => <li key={s.id} className={s.id === on ? "open" : ""}><p>{word(s)}<small>{s.word.works.length}</small></p>{s.id === on && run}</li>)}
        </ul>
        {more}
      </div>
    );
  }
  if (net === "follows") return <div className="net follows" ref={root}>{lines}<div className="words">{sections.map(word)}</div><div className="run" key={key}>{cards("60vw")}{more}</div></div>;
  const half = [shown.filter((_, i) => i % 2 === 0), shown.filter((_, i) => i % 2 === 1)];
  return (
    <div className={`net ${net}`} ref={root}>
      {lines}
      <div className="words"><p>{sections.slice(0, 4).map(word)}</p><p>{[4, 6, 5].map((i) => word(sections[i]))}</p></div>
      {net === "swipe" ? <div className="strip" ref={strip} key={key}>{cards("72vw")}</div> : <div className="pair" key={key}>{half.map((h, i) => <div key={i}>{h.map((w) => <Card key={w.id} w={w} wide="42vw" style={{ "--shape": Math.max(0.8, Math.min(1.5, w.shape)) } as CSSProperties} />)}</div>)}</div>}
      {more}
    </div>
  );
}
