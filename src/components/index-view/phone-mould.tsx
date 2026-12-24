"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { MapNode } from "@/content/map";
import { site } from "@/content/site";
import { whenSmall, type PhoneWord, type PhoneWork } from "./phone-index";
import { mountMap } from "./practice-engine";
import { crumbs, roads, type Spot } from "./roads";
import { WorkLink } from "./work-link";

/** Where each word sits, in hundredths of the screen, and what it is joined to besides the name. */
const PLACES: Record<string, [number, number]> = {
  "recent-gigs": [31, 17.5], tours: [78, 24], "recent-visuals": [63, 35], festivals: [21, 36],
  installations: [71, 63.5], "music-videos": [27, 65], software: [70, 80], everything: [28, 86],
};
const BESIDE: [string, string][] = [["recent-gigs", "tours"], ["recent-gigs", "festivals"], ["tours", "recent-visuals"], ["recent-visuals", "installations"], ["festivals", "music-videos"], ["installations", "software"], ["music-videos", "everything"], ["everything", "software"], ["recent-gigs", "recent-visuals"], ["installations", "everything"]];
const NAV = [["/map/", "map"], ["/cv/", "cv"], ["/info/", "about / contact"], ["/tools/", "my tools"]];
/** Pictures shown at once under a word. */
const FEW = 4;

/** Four pictures round a word: a large one beside a small one, and the other way about below. */
function round(works: PhoneWork[], W: number, H: number): CSSProperties[] {
  const top = 52, under = 54, mid = (top + H - 34) / 2, tall = mid - top - 46 - under;
  return works.map((w, i) => {
    const big = i === 0 || i === 3, left = i % 2 === 0, below = i > 1, shape = Math.max(big ? 1.05 : 0.85, Math.min(1.5, w.shape));
    const h = Math.min((W * (big ? 0.52 : 0.35)) / shape, tall - (big ? 0 : 26)), wide = h * shape, full = h + under;
    // the large ones keep to the outside, the small ones come in towards the word
    const y = below ? (big ? H - 34 - full : mid + 52) : big ? top : mid - 46 - full;
    return { left: left ? 14 : W - 14 - wide, top: y, width: wide, "--h": `${h}px` } as CSSProperties;
  });
}

/**
 * The whole first screen of a phone: the name in the middle, words round it, and
 * the slime mould grown between them out to the edges. Pressing a word grows it
 * again round that word, out to pictures of what is under it.
 */
export function PhoneMould({ works, words, see, cut }: { works: PhoneWork[]; words: PhoneWord[]; see(w: PhoneWord | null): void; cut(w: PhoneWord | null): void }) {
  const root = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState<{ word: PhoneWord; from: number } | null>(null), [size, setSize] = useState<[number, number] | null>(null);

  const shown = open ? open.word.works.map((id) => works.find((w) => w.id === id)!).filter((w) => w.pic) : [], many = shown.length;
  const few = open ? Array.from({ length: Math.min(FEW, many) }, (_, i) => shown[(open.from + i) % many]) : [], spots = open && size ? round(few, ...size) : [];
  const now = open ? `${open.word.id} ${open.from}` : "";

  // drawn again when the screen turns, not when its bars come and go
  useEffect(() => whenSmall(() => {
    let was = 0; const e = root.current!, look = () => { if (e.clientWidth === was) return; was = e.clientWidth; setSize([e.clientWidth, e.clientHeight]); };
    const o = new ResizeObserver(look); o.observe(e); return () => o.disconnect();
  }), []);

  useEffect(() => {
    if (!size) return;
    const [W, H] = size, frame = root.current!.getBoundingClientRect(), at: Record<string, Spot> = {}, sizes: Record<string, [number, number]> = {}, joins: [string, string][] = [];
    const things = [...root.current!.querySelectorAll<HTMLElement>("[data-spot]")];
    for (const e of things) { const b = e.getBoundingClientRect(), id = e.dataset.spot!; at[id] = { x: b.x - frame.x + b.width / 2, y: b.y - frame.y + b.height / 2, w: b.width, h: b.height }; sizes[id] = [b.width + 6, b.height + 6]; }
    const from = things.find((e) => e.dataset.from !== undefined)!.dataset.spot!, inner = Object.keys(at).filter((id) => !id.startsWith("/"));
    for (const id of inner) if (id !== from) joins.push([id, from]);
    joins.push(...BESIDE.filter((j) => j.every((id) => at[id])));
    // it runs off every side of the screen, from whatever is nearest
    const edge: [number, number][] = [[0.02, 0.1], [0, 0.27], [0, 0.47], [0, 0.58], [0, 0.76], [0.02, 0.97], [0.48, 1], [0.86, 0.99], [1, 0.9], [1, 0.72], [1, 0.52], [1, 0.4], [1, 0.14]];
    const nearest = (x: number, y: number, n: number) => inner.map((id) => ({ id, d: Math.hypot(Math.max(0, Math.abs(at[id].x - x) - at[id].w / 2), Math.max(0, Math.abs(at[id].y - y) - at[id].h / 2)) })).sort((a, b) => a.d - b.d).slice(0, n).map((n) => n.id);
    const ends = edge.map(([x, y], i) => { const id = `edge-${i}`, X = Math.max(5, Math.min(W - 5, x * W)), Y = Math.max(5, Math.min(H - 5, y * H)); for (const o of nearest(X, Y, 2)) joins.push([id, o]); return [id, { x: X, y: Y, w: 0, h: 0 }] as [string, Spot]; });
    const loose = crumbs(W, H, at, 50).map(([x, y], i) => { const id = `crumb-${i}`; joins.push([id, nearest(x, y, 1)[0]]); return [id, { x, y, w: 0, h: 0 }] as [string, Spot]; });
    loose.forEach(([a, p], i) => { const by = loose.filter((_, j) => j > i).sort((m, n) => Math.hypot(m[1].x - p.x, m[1].y - p.y) - Math.hypot(n[1].x - p.x, n[1].y - p.y))[0]; if (by) joins.push([a, by[0]]); });
    for (const e of things) { const id = e.dataset.spot!; if (id.startsWith("/")) joins.push([id, nearest(at[id].x, at[id].y, 1)[0]]); }
    for (const [id, s] of [...ends, ...loose]) { at[id] = s; sizes[id] = [0, 0]; }
    const nodes = Object.keys(at).map((id): MapNode => ({ id, type: things.some((e) => e.dataset.spot === id && e.tagName === "BUTTON") || id === from ? "d" : "w", label: id, part: 0 }));
    const m = mountMap(svg.current!, canvas.current, { nodes, joins: [], look: "mould", inside: true, alone: { plan: roads(W, H, at, joins), sizes, from, round: ["name", "under"] }, pick: () => {} });
    // each thing appears as the mould gets to it, but for the menu, which is there from the start
    const o = at[from], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) for (const e of things) { if (e.dataset.spot!.startsWith("/")) continue; const s = at[e.dataset.spot!], away = Math.hypot(s.x - o.x, s.y - o.y); e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: (away / Math.max(W, H)) * 170 * 16.7 * 0.9, fill: "backwards" }); }
    dispatchEvent(new Event("scroll"));
    return () => m.stop();
  }, [size, now]);

  const press = (w: PhoneWord) => { setOpen({ word: w, from: 0 }); cut(w); }, back = () => { setOpen(null); cut(null); };
  return (
    <div className="land" ref={root}>
      <canvas ref={canvas} aria-hidden />
      <svg ref={svg} aria-hidden><g data-lines /><g data-names /><g data-pics /></svg>
      <nav aria-label="Pages">{NAV.map(([to, name]) => <Link key={to} href={to} data-spot={to}>{name}</Link>)}</nav>
      {open ? (
        <div className="near" key={now}>
          <div className="under" data-spot="under" data-from="">
            <b>{open.word.name}</b>
            <p>
              <button type="button" onClick={back}>back</button>
              {many > FEW && <button type="button" onClick={() => setOpen({ word: open.word, from: (open.from + FEW) % many })}>more</button>}
              <button type="button" onClick={() => see(open.word)}>all {open.word.works.length}</button>
            </p>
          </div>
          {few.map((w, i) => (
            <WorkLink key={w.id} href={w.url} data-id={w.id} data-spot={w.id} className="look" style={spots[i]}>
              <span className="shot" data-clip={w.clip ?? undefined}><img src={w.pic!} srcSet={w.set} sizes="54vw" alt="" /></span>
              <b>{w.name}</b><i>{w.what}, {open.word.id === "recent-gigs" ? w.month : w.year}</i>
            </WorkLink>
          ))}
        </div>
      ) : (
        <div className="near" key="">
          <p className="me-name" data-spot="name" data-from="">{site.name.split(" ").map((n) => <span key={n}>{n}</span>)}</p>
          {words.filter((w) => w.front).map((w) => <button type="button" key={w.id} className="word" data-spot={w.id} style={{ left: `${PLACES[w.id][0]}%`, top: `${PLACES[w.id][1]}%` }} onClick={() => press(w)}>{w.name}</button>)}
          <button type="button" className="word" data-spot="everything" style={{ left: `${PLACES.everything[0]}%`, top: `${PLACES.everything[1]}%` }} onClick={() => see(null)}>all work</button>
        </div>
      )}
    </div>
  );
}
