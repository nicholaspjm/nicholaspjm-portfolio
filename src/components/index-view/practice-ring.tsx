"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { MapNode } from "@/content/map";
import { kept } from "./engine";
import { mountMap, type MapHandle } from "./practice-engine";
import { TryBar, useTried } from "./try-bar";
import { WorkLink } from "./work-link";

export interface Shot { id: string; name: string; about: string; text: string; url: string; still: string | null; whole?: boolean }
/** Between two pictures, and what a name takes up under one. */
const GAP = 12, NAME = 22;

/**
 * The ring, and the wall of pictures beside it (children). They are one thing:
 * pointing at a name or a line in the ring puts what it gathers where the wall
 * is, pointing at a picture lights its name, and the ring keeps the section
 * being looked at lit. A press on a word cuts the wall down to it, and on a
 * work opens its page. The ring only repeats what is in the figure and the
 * wall, so it is left out of the tab order and of what is read aloud.
 */
export function PracticeRing({ nodes, joins, shots, children }: { nodes: MapNode[]; joins: [string, string][]; shots: Shot[]; children: ReactNode }) {
  const svg = useRef<SVGSVGElement>(null), panel = useRef<HTMLDivElement>(null), beside = useRef<HTMLDivElement>(null), map = useRef<MapHandle | null>(null), router = useRouter(), shape = useTried("ring");
  const [on, setOn] = useState<{ id: string; w: number; h: number } | null>(null), going = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), beyond = useRef(false);
  /** It stays a moment, so that the pointer can cross over to the pictures. */
  const leave = () => { clearTimeout(going.current); going.current = setTimeout(() => { setOn(null); map.current?.point(null); }, 240); };

  useEffect(() => {
    const words = new Set(nodes.filter((n) => n.word).map((n) => n.id)), side = beside.current!, wall = side.querySelector<HTMLElement>("[data-wall]")!, off = new AbortController(), { signal } = off;
    const tell = (id: string | null) => { history.replaceState(history.state, "", id ? `#${id}` : location.pathname + location.search); dispatchEvent(new Event("hashchange")); };
    const m = (map.current = mountMap(svg.current!, null, {
      nodes, joins, look: "ring", inside: true, shape,
      over(id) {
        if (!id) return beyond.current ? undefined : leave(); clearTimeout(going.current); const p = panel.current!;
        if (p.offsetParent) setOn({ id, w: p.clientWidth, h: p.clientHeight });
      },
      pick(id) {
        clearTimeout(going.current); setOn(null); const url = id && shots.find((s) => s.id === id)?.url;
        if (!url) { if (id || kept.word) tell(id); if (id) side.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
        else if (/^https?:/.test(url)) window.open(url, "_blank", "noopener"); else router.push(url);
      },
    }));
    const follow = () => m.hold(kept.word && words.has(kept.word) ? kept.word : null); follow();
    window.addEventListener("word", follow, { signal }); window.addEventListener("hashchange", follow, { signal });
    wall.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") m.point((e.target as Element).closest<HTMLElement>(".cell, [data-word]")?.dataset.id ?? (e.target as Element).closest<HTMLElement>("[data-word]")?.dataset.word ?? null); }, { signal });
    wall.addEventListener("pointerleave", () => m.point(null), { signal });
    // the section in the middle of the window
    const parts = [...wall.querySelectorAll<HTMLElement>("section")].map((el) => ({ el, ids: [...el.querySelectorAll<HTMLElement>(".cell, [data-word]")].map((e) => e.dataset.id ?? e.dataset.word!) }));
    let raf = 0, last: unknown = null;
    const look = () => { raf = 0; const y = innerHeight * 0.45, at = parts.find((p) => !p.el.hidden && p.el.getBoundingClientRect().bottom > y) ?? parts[parts.length - 1]; if (at !== last) { last = at; m.rest(at.ids); } };
    window.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(look); }, { passive: true, signal }); look();
    return () => { off.abort(); cancelAnimationFrame(raf); clearTimeout(going.current); m.stop(); map.current = null; };
  }, [nodes, joins, shots, router, shape]);

  const one = on && shots.find((s) => s.id === on.id), word = on && !one ? nodes.find((n) => n.id === on.id) : null;
  const list = word ? shots.filter((s) => joins.some(([a, b]) => a === s.id && b === word.id)).sort((a, b) => Number(!a.still) - Number(!b.still)) : [];
  // the largest size at which all of them fit
  let across = 1; const wide = (n: number) => (on!.w - GAP * (n - 1)) / n;
  if (list.length) while (across < 8 && Math.ceil(list.length / across) * (wide(across) / 1.5 + NAME + GAP) > on!.h - 34) across++;
  const face = (s: Shot) => s.still ? <img src={s.still} alt="" className={s.whole ? "all" : undefined} /> : <span className="none">Picture coming soon</span>;
  return (
    <div className={`joined${on ? " live" : ""}${shape === 2 ? " was" : ""}`}>
      <div className={`ringed map-ring${shape === 2 ? " was" : ""}`} aria-hidden>
        <svg ref={svg}><g data-lines /><g data-names /><g data-pics /></svg>
      </div>
      <div className="beside" ref={beside}>
        <div className="shown" aria-hidden>
          <div ref={panel} onPointerEnter={() => { beyond.current = true; clearTimeout(going.current); if (on) going.current = setTimeout(() => map.current?.point(on.id), 30); }} onPointerLeave={() => { beyond.current = false; leave(); }}>
            {word && <h2>{word.label}</h2>}
            {word && <div className="lot" style={{ gridTemplateColumns: `repeat(${across}, minmax(0, 1fr))` }}>{list.map((s) => <WorkLink key={s.id} data-id={s.id} href={s.url} tabIndex={-1}>{face(s)}<b>{s.name}</b></WorkLink>)}</div>}
            {one && <WorkLink data-id={one.id} href={one.url} tabIndex={-1} className="alone">{face(one)}<b>{one.name}</b><i>{one.about}</i><span>{one.text}</span></WorkLink>}
          </div>
        </div>
        {children}
      </div>
      <TryBar what="ring" />
    </div>
  );
}
