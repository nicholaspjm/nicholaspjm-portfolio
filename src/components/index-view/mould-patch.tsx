"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import type { MapNode } from "@/content/map";
import { calm, whenSmall } from "./phone-index";
import { mountMap, type MapHandle } from "./practice-engine";
import { crumbs, roads, type Spot } from "./roads";

/** Where the trunk crosses from one stretch into the next, so that the page reads as one growth. */
const SEAM = 0.5;

/**
 * A stretch of slime mould. Whatever inside it has `data-spot` is something it
 * grows to, and it keeps off all of them. Everything is fed through one trunk:
 * on the first screen that comes up from the foot of it, and in the stretches
 * below it comes down from the one above. A stretch with nothing `below` starts
 * from whatever has `data-from`. `joins` adds what else leads to what; without
 * it that is whatever is nearest. It is worked out shortly before it comes into view and
 * grows once it does. A press on open ground sets it growing again from there.
 */
export function MouldPatch({ now, joins, menu: bar, above, below, className = "", style, children }: { now: string; joins?: [string, string][]; /** the menu, which stays at the top of the window and so is not inside */ menu?: RefObject<HTMLElement | null>; above?: boolean; below?: boolean; className?: string; style?: CSSProperties; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), canvas = useRef<HTMLCanvasElement>(null), map = useRef<MapHandle | null>(null), given = useRef(joins);
  useEffect(() => { given.current = joins; });

  useEffect(() => whenSmall(() => {
    const box = root.current!; let had = 0, close = false, begun = false, seen: IntersectionObserver | undefined;
    function grow() {
      if (!close || !box.clientWidth || box.clientWidth === had) return; // not when a phone's bars come and go
      had = box.clientWidth; map.current?.stop(); seen?.disconnect();
      const W = had, H = box.clientHeight, frame = box.getBoundingClientRect(), at: Record<string, Spot> = {}, sizes: Record<string, [number, number]> = {}, all: [string, string][] = [];
      const head = bar?.current, top = head?.getBoundingClientRect(), things = [...box.querySelectorAll<HTMLElement>("[data-spot]"), ...(head?.querySelectorAll<HTMLElement>("[data-spot]") ?? [])];
      for (const e of things) { const b = e.getBoundingClientRect(), id = e.dataset.spot!; at[id] = { x: b.x - frame.x + b.width / 2, y: b.y - (top && head!.contains(e) ? top.y : frame.y) + b.height / 2, w: b.width, h: b.height }; sizes[id] = [b.width + 6, b.height + 6]; }
      const menu = (id: string) => id.startsWith("/"), inner = Object.keys(at).filter((id) => !menu(id)), own = things.find((e) => e.dataset.from !== undefined)!.dataset.spot!, from = above ? "head" : below ? "foot" : own;
      const nearest = (x: number, y: number, n: number, but = "") => inner.filter((id) => id !== but).map((id) => ({ id, d: Math.hypot(Math.max(0, Math.abs(at[id].x - x) - at[id].w / 2), Math.max(0, Math.abs(at[id].y - y) - at[id].h / 2)) })).sort((a, b) => a.d - b.d).slice(0, n).map((n) => n.id);
      if (given.current) all.push(...given.current.filter((j) => j.every((id) => at[id]))); else for (const id of inner) all.push([id, nearest(at[id].x, at[id].y, 1, id)[0]]);
      // the trunk, and everything on it
      const ends: [string, Spot][] = [...(above ? [["head", { x: W * SEAM, y: 5, w: 0, h: 0 }] as [string, Spot]] : []), ...(below ? [["foot", { x: W * SEAM, y: H - 5, w: 0, h: 0 }] as [string, Spot]] : [])];
      if (above && below) all.push(["head", "foot"]);
      for (const id of inner) if (id !== from) all.push([id, from]);
      for (const e of things) { const id = e.dataset.spot!; if (menu(id)) all.push([id, nearest(at[id].x, at[id].y, 1)[0]]); }
      // and twigs into the open ground, off whichever vein is nearest
      const loose = crumbs(W, H, at, 84, above ? 16 : 48).map(([x, y], i) => { const id = `crumb-${i}`; all.push([id, from]); return [id, { x, y, w: 0, h: 0 }] as [string, Spot]; });
      for (const [id, s] of [...ends, ...loose]) { at[id] = s; sizes[id] = [0, 0]; }
      const nodes = Object.keys(at).map((id): MapNode => ({ id, type: things.some((e) => e.dataset.spot === id && e.tagName === "BUTTON") ? "d" : "w", label: id, part: 0 }));
      map.current = mountMap(svg.current!, canvas.current, { nodes, joins: [], look: "mould", inside: true, alone: { plan: roads(W, H, at, all), sizes, from, round: ["name", "under"] }, pick: () => {} });
      if (begun || calm()) return;
      // each thing appears as the mould gets to it, but for the menu, which is there from the start
      const o = at[from], shows = things.filter((e) => !menu(e.dataset.spot!)).map((e) => { const s = at[e.dataset.spot!], away = Math.hypot(s.x - o.x, s.y - o.y), a = e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: Math.min(1400, (away / Math.max(W, H)) * 2550), fill: "backwards" }); a.pause(); return a; });
      seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; begun = true; seen!.disconnect(); shows.forEach((a) => a.play()); }); seen.observe(box);
    }
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { close = true; near.disconnect(); grow(); } }, { rootMargin: "500px 0px" }); near.observe(box);
    const sized = new ResizeObserver(grow); sized.observe(box); dispatchEvent(new Event("scroll"));
    return () => { near.disconnect(); sized.disconnect(); seen?.disconnect(); map.current?.stop(); map.current = null; };
  }), [now, above, below, bar]);

  return (
    <div className={`patch ${className}`} style={style} ref={root} onClick={(e) => { if ((e.target as Element).closest("a, button")) return; const b = root.current!.getBoundingClientRect(); map.current?.grow?.(e.clientX - b.x, e.clientY - b.y); }}>
      <canvas ref={canvas} aria-hidden />
      <svg ref={svg} aria-hidden><g data-lines /><g data-names /><g data-pics /></svg>
      <div className="near" key={now}>{children}</div>
    </div>
  );
}
