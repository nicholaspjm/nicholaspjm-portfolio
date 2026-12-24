"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { MapNode } from "@/content/map";
import { calm, whenSmall } from "./phone-index";
import { mountMap, type MapHandle } from "./practice-engine";
import { crumbs, roads, type Spot } from "./roads";

/** Where the mould crosses from one stretch into the next, so that the page reads as one growth. */
const SEAMS = [0.17, 0.5, 0.84];

/**
 * A stretch of slime mould. Whatever inside it has `data-spot` is something it
 * grows to, starting from the one with `data-from`, and it keeps off all of
 * them. `joins` says what leads to what; without it everything is joined to
 * whatever is nearest. It is worked out shortly before it comes into view and
 * grows once it does. A press on open ground sets it growing again from there.
 */
export function MouldPatch({ now, joins, above, below, className = "", style, children }: { now: string; joins?: [string, string][]; above?: boolean; below?: boolean; className?: string; style?: CSSProperties; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), canvas = useRef<HTMLCanvasElement>(null), map = useRef<MapHandle | null>(null), given = useRef(joins);
  useEffect(() => { given.current = joins; });

  useEffect(() => whenSmall(() => {
    const box = root.current!; let had = 0, close = false, begun = false, seen: IntersectionObserver | undefined;
    function grow() {
      if (!close || !box.clientWidth || box.clientWidth === had) return; // not when a phone's bars come and go
      had = box.clientWidth; map.current?.stop(); seen?.disconnect();
      const W = had, H = box.clientHeight, frame = box.getBoundingClientRect(), at: Record<string, Spot> = {}, sizes: Record<string, [number, number]> = {}, all: [string, string][] = [];
      const things = [...box.querySelectorAll<HTMLElement>("[data-spot]")];
      for (const e of things) { const b = e.getBoundingClientRect(), id = e.dataset.spot!; at[id] = { x: b.x - frame.x + b.width / 2, y: b.y - frame.y + b.height / 2, w: b.width, h: b.height }; sizes[id] = [b.width + 6, b.height + 6]; }
      const from = things.find((e) => e.dataset.from !== undefined)!.dataset.spot!, menu = (id: string) => id.startsWith("/"), inner = Object.keys(at).filter((id) => !menu(id));
      const nearest = (x: number, y: number, n: number, but = "") => inner.filter((id) => id !== but).map((id) => ({ id, d: Math.hypot(Math.max(0, Math.abs(at[id].x - x) - at[id].w / 2), Math.max(0, Math.abs(at[id].y - y) - at[id].h / 2)) })).sort((a, b) => a.d - b.d).slice(0, n).map((n) => n.id);
      if (given.current) all.push(...given.current.filter((j) => j.every((id) => at[id]))); else for (const id of inner) for (const o of nearest(at[id].x, at[id].y, 2, id)) all.push([id, o]);
      for (const e of things) { const id = e.dataset.spot!; if (menu(id)) all.push([id, nearest(at[id].x, at[id].y, 1)[0]]); }
      // it runs off both sides of the screen, and into the stretches above and below, from whatever is nearest
      const down = Math.round(H / 125), edge: [number, number][] = [...(above ? SEAMS.map((x): [number, number] => [x, 0]) : []), ...(below ? SEAMS.map((x): [number, number] => [x, 1]) : []), ...Array.from({ length: down * 2 }, (_, i): [number, number] => [i % 2, (Math.floor(i / 2) + (i % 2 ? 0.75 : 0.45)) / down])];
      const ends = edge.map(([x, y], i) => { const id = `edge-${i}`, X = Math.max(5, Math.min(W - 5, x * W)), Y = Math.max(5, Math.min(H - 5, y * H)); for (const o of nearest(X, Y, 2)) all.push([id, o]); return [id, { x: X, y: Y, w: 0, h: 0 }] as [string, Spot]; });
      const loose = crumbs(W, H, at, 50, above ? 16 : 48).map(([x, y], i) => { const id = `crumb-${i}`; all.push([id, nearest(x, y, 1)[0]]); return [id, { x, y, w: 0, h: 0 }] as [string, Spot]; });
      loose.forEach(([a, p], i) => { const by = loose.filter((_, j) => j > i).sort((m, n) => Math.hypot(m[1].x - p.x, m[1].y - p.y) - Math.hypot(n[1].x - p.x, n[1].y - p.y))[0]; if (by) all.push([a, by[0]]); });
      for (const [id, s] of [...ends, ...loose]) { at[id] = s; sizes[id] = [0, 0]; }
      const nodes = Object.keys(at).map((id): MapNode => ({ id, type: id === from || things.some((e) => e.dataset.spot === id && e.tagName === "BUTTON") ? "d" : "w", label: id, part: 0 }));
      map.current = mountMap(svg.current!, canvas.current, { nodes, joins: [], look: "mould", inside: true, alone: { plan: roads(W, H, at, all), sizes, from, round: ["name", "under"] }, pick: () => {} });
      if (begun || calm()) return;
      // each thing appears as the mould gets to it, but for the menu, which is there from the start
      const o = at[from], shows = things.filter((e) => !menu(e.dataset.spot!)).map((e) => { const s = at[e.dataset.spot!], away = Math.hypot(s.x - o.x, s.y - o.y), a = e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: Math.min(1400, (away / Math.max(W, H)) * 2550), fill: "backwards" }); a.pause(); return a; });
      seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; begun = true; seen!.disconnect(); shows.forEach((a) => a.play()); }); seen.observe(box);
    }
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { close = true; near.disconnect(); grow(); } }, { rootMargin: "500px 0px" }); near.observe(box);
    const sized = new ResizeObserver(grow); sized.observe(box); dispatchEvent(new Event("scroll"));
    return () => { near.disconnect(); sized.disconnect(); seen?.disconnect(); map.current?.stop(); map.current = null; };
  }), [now, above, below]);

  return (
    <div className={`patch ${className}`} style={style} ref={root} onClick={(e) => { if ((e.target as Element).closest("a, button")) return; const b = root.current!.getBoundingClientRect(); map.current?.grow?.(e.clientX - b.x, e.clientY - b.y); }}>
      <canvas ref={canvas} aria-hidden />
      <svg ref={svg} aria-hidden><g data-lines /><g data-names /><g data-pics /></svg>
      <div className="near" key={now}>{children}</div>
    </div>
  );
}
