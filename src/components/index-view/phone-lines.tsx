"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Views } from "@/components/layout/views";
import { press } from "./engine";
import { calm, whenSmall, type PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

export interface Graph {
  /** row by row: as many works on the left as on the right as there are words between them */
  left: { id: string; name: string }[]; right: { id: string; name: string }[];
  /** what to call any work, on it or not */
  names: Record<string, string>;
  words: { id: string; name: string; short: string; works: string[] }[];
}
/** Opened one after another until something is touched. */
const ROUND = ["xx", "hybrid", "a7x", "organica", "nin", "a326", "nike", "chadstone"];
const f = (v: number) => v.toFixed(1);

/**
 * The front page's figure stood on end, for a phone: the stack of pictures
 * across the top, and under it the best known works down both sides with the
 * words between them, all joined by lines. A finger drawn over any of it opens what it is on.
 */
export function PhoneLines({ works, graph }: { works: PhoneWork[]; graph: Graph }) {
  const root = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), pile = useRef<HTMLDivElement>(null), names = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState("xx"), [woken, setWoken] = useState(false);
  const aim = useRef<(id: string) => void>(() => {}), was = useRef<string | null>(null);
  const words = graph.words, word = words.find((w) => w.id === on), work = works.find((w) => w.id === on);
  // from the foot of the graph up, a side at a time, so that the lines up the margins never cross
  const rows = words.length, stack = useMemo(() => graph.words.flatMap((_, i) => [graph.left[rows - 1 - i], graph.right[rows - 1 - i]]).map((n) => works.find((w) => w.id === n.id)!), [graph, works, rows]);
  const wires = useMemo(() => [...words.flatMap((w) => w.works.filter((id) => stack.some((s) => s.id === id)).map((id) => ({ word: w.id as string | null, work: id }))), ...stack.map((w) => ({ word: null as string | null, work: w.id }))], [words, stack]);
  const lit = (w: { word: string | null; work: string }) => (word ? (w.word === on || (!w.word && word.works.includes(w.work))) : w.work === on);

  useEffect(() => whenSmall(() => {
    const box = root.current!, el = pile.current!, strips = [...el.children] as HTMLElement[], paths = [...svg.current!.children] as SVGPathElement[], cur = strips.map(() => 1), want = strips.map(() => 1), n = strips.length;
    let W = 0, H = 0, raf = 0, last = 0, at = -1, ends: ((y: number[]) => string)[] = [], now = "xx";
    function lay() {
      if (!names.current) return;
      const o = box.getBoundingClientRect(), p = el.getBoundingClientRect(); W = p.width; H = p.height; const top = p.top - o.top, edge = [p.left - o.left, p.right - o.left], mid = o.width / 2;
      const place = (id: string) => { const b = names.current!.querySelector(`[data-id="${CSS.escape(id)}"]`)!.getBoundingClientRect(); return { l: b.left - o.left, r: b.right - o.left, y: b.top - o.top + b.height / 2 }; };
      strips.forEach((s, i) => { const img = s.querySelector("img"); if (img) img.style.height = `${W / stack[i].shape}px`; });
      // level with its name until it is past the longest of them
      const past = [Math.max(...graph.left.map((n) => place(n.id).r)) + 3, Math.min(...graph.right.map((n) => place(n.id).l)) - 3];
      ends = wires.map((w) => {
        const a = place(w.work), left = a.l < mid - 20 && a.r < mid;
        if (w.word) { const b = place(w.word), x = left ? a.r + 3 : a.l - 3, X = left ? b.l - 4 : b.r + 4, P = left ? past[0] : past[1], m = (P + X) / 2, d = `M${f(x)},${f(a.y)}H${f(P)}C${f(m)},${f(a.y)} ${f(m)},${f(b.y)} ${f(X)},${f(b.y)}`; return () => d; }
        // from the outside of its name, up the margin and into its picture; no two run up the same way
        const i = stack.findIndex((s) => s.id === w.work), x = left ? a.l - 3 : a.r + 3, k = 3 + (i >> 1) * 1.15, g = left ? k : o.width - k, X = left ? edge[0] : edge[1];
        return (ys: number[]) => { const y = top + ys[i], bend = Math.min(18, (a.y - y) / 2); return `M${f(x)},${f(a.y)}Q${f(g)},${f(a.y)} ${f(g)},${f(a.y - bend)}L${f(g)},${f(y + bend)}Q${f(g)},${f(y)} ${f(X)},${f(y)}`; };
      });
      draw(); if (!paths[0].hasAttribute("d")) paths.forEach((p, i) => p.setAttribute("d", ends[i](mids)));
    }
    let mids: number[] = [];
    function draw() {
      const k = H / cur.reduce((a, b) => a + b, 0); let y = 0; mids = [];
      strips.forEach((s, i) => { const h = cur[i] * k; mids.push(y + h / 2); s.style.height = f(h) + "px"; s.style.transform = `translateY(${f(y)}px)`; const img = s.querySelector("img"); if (img) press(img, W / stack[i].shape, h); y += h; });
      wires.forEach((w, i) => { paths[i].setAttribute("d", ends[i](mids)); });
    }
    const tick = (t: number) => { const dt = Math.min(0.05, (t - last) / 1000); last = t; let more = false; cur.forEach((c, i) => { const d = want[i] - c, k = at < 0 ? 18 : 22 / (1 + Math.abs(i - at) * 0.03); if (Math.abs(d) > 0.15) { cur[i] = c + d * (1 - Math.exp(-dt * k)); more = true; } else cur[i] = want[i]; }); draw(); raf = more ? requestAnimationFrame(tick) : 0; };
    aim.current = (id) => {
      now = id; if (!H) return; const has = words.find((w) => w.id === id)?.works ?? [id], one = has.length === 1; at = one ? stack.findIndex((s) => s.id === has[0]) : -1;
      const here = has.filter((w) => stack.some((s) => s.id === w)).length, thin = one ? 0 : 2, open = one ? Math.min(W * 0.7, H * 0.8) : (H - (n - here) * thin) / here, rest = one ? (H - open) / (n - 1) : thin;
      stack.forEach((s, i) => { want[i] = has.includes(s.id) ? open : rest; });
      if (calm()) { want.forEach((v, i) => { cur[i] = v; }); draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    const o = new ResizeObserver(() => { lay(); aim.current(now); }); o.observe(el);
    return () => { o.disconnect(); cancelAnimationFrame(raf); aim.current = () => {}; };
  }), [stack, wires, words, graph]);
  useEffect(() => { aim.current(on); }, [on]);
  // it shows what it does until it is touched
  useEffect(() => {
    if (woken || calm()) return;
    const t = setInterval(() => { if (!document.hidden && root.current?.offsetParent) setOn((o) => ROUND[(ROUND.indexOf(o) + 1) % ROUND.length]); }, 3600);
    return () => clearInterval(t);
  }, [woken]);

  /** The name the finger is on: the column first, then whichever is level with it. */
  const nearest = (x: number, y: number) => {
    let best = "", d = Infinity;
    for (const e of names.current!.querySelectorAll<HTMLElement>("[data-id]")) { const b = e.getBoundingClientRect(), k = Math.max(0, b.left - x, x - b.right) * 1.5 + Math.abs((b.top + b.bottom) / 2 - y); if (k < d) { d = k; best = e.dataset.id!; } }
    return best;
  };
  const strip = (y: number) => { const all = [...pile.current!.children] as HTMLElement[]; const i = all.findIndex((e) => e.getBoundingClientRect().bottom > y); return stack[i < 0 ? all.length - 1 : i].id; };
  /** A second press on what is already open goes to its page. */
  const visit = (id: string) => root.current!.querySelector<HTMLElement>(`.tell a[data-id="${CSS.escape(id)}"]`)?.click();
  const drawn = useRef(false), slide = (e: React.PointerEvent) => setOn(nearest(e.clientX, e.clientY));
  const kin = (id: string) => (word ? word.works.includes(id) : !!words.find((w) => w.id === id)?.works.includes(on));
  const cls = (id: string, more = "") => `${more}${id === on ? " on" : kin(id) ? " kin" : ""}`.trim() || undefined;
  const side = (list: Graph["left"], out = "") => list.map((n) => <WorkLink key={n.id} href={works.find((w) => w.id === n.id)!.url} data-id={n.id} className={cls(n.id, out)}>{n.name}</WorkLink>);
  return (
    <div className="lines still" ref={root}>
      <svg ref={svg} aria-hidden>{wires.map((w) => <path key={`${w.word}>${w.work}`} className={lit(w) ? "on" : undefined} />)}</svg>
      <div
        className="pile" ref={pile}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setWoken(true); const id = strip(e.clientY); was.current = id === on ? id : null; setOn(id); }}
        onPointerMove={(e) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const id = strip(e.clientY); if (id !== on) { was.current = null; setOn(id); } }}
        onPointerUp={() => { if (was.current) visit(was.current); }}
      >
        {stack.map((w) => w.pic ? <div key={w.id} className="b" style={{ backgroundImage: `url("${w.tiny}")` }}><img src={w.pic} srcSet={w.set} sizes="92vw" alt="" draggable={false} /></div> : <div key={w.id} className="b plate"><span>{w.name}</span></div>)}
      </div>
      <div className="tell">
        {work && <><span className="top"><WorkLink href={work.url} data-id={work.id}>{work.name}</WorkLink>{work.role}. {work.year}</span><p>{work.text}</p></>}
        {word && <><span className="top"><b>{word.name}</b>{word.works.length === 1 ? "1 project" : `${word.works.length} projects`}</span><p>{word.works.map((id, i) => { const w = works.find((o) => o.id === id)!; return <span key={id}>{i > 0 && ", "}<WorkLink href={w.url} data-id={id}>{graph.names[id]}</WorkLink></span>; })}</p></>}
      </div>
      <div
        className="graph" ref={names} style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setWoken(true); drawn.current = true; const id = nearest(e.clientX, e.clientY); was.current = woken && id === on && !word ? id : null; slide(e); }}
        onPointerMove={(e) => { if (!drawn.current) return; if (nearest(e.clientX, e.clientY) !== on) was.current = null; slide(e); }}
        onPointerUp={() => { drawn.current = false; if (was.current) visit(was.current); }}
        onPointerCancel={() => { drawn.current = false; }}
      >
        {side(graph.left)}
        {words.map((w) => <button type="button" key={w.id} data-id={w.id} className={cls(w.id)} onClick={(e) => { if (!e.detail) { setWoken(true); setOn(w.id); } }}>{w.short}</button>)}
        {side(graph.right, "out")}
      </div>
      <p className="more">All {works.length} projects<Views /></p>
    </div>
  );
}
