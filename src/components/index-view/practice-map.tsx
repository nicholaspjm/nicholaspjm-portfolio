"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { MapNode } from "@/content/map";
import { kept } from "./engine";
import { LOOKS, mountMap, type Look, type MapHandle, type Plans } from "./practice-engine";
import { WorkLink } from "./work-link";

export interface MapWork { id: string; name: string; role: string; year: string; text: string; url: string; still: string | null; small: string | null }

/**
 * The map: the whole practice, with every work listed beside it, in three ways.
 * Pointing at a name, on the map or in the list, lights what it is joined to;
 * pressing it says what it is. A phone has the slime mould only.
 */
export function PracticeMap({ nodes, joins, works }: { nodes: MapNode[]; joins: [string, string][]; works: MapWork[] }) {
  const svg = useRef<SVGSVGElement>(null), canvas = useRef<HTMLCanvasElement>(null), handle = useRef<MapHandle | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [look, setLook] = useState<Look | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [plan, setPlan] = useState<Plans | null>(null);

  const pick = useCallback((id: string | null) => {
    setHeld(id); kept.word = nodes.find((x) => x.id === id)?.word ?? null;
  }, [nodes]);

  // what the address asks for: a look, and a name to start on
  useEffect(() => {
    const first = setTimeout(() => {
      const q = new URLSearchParams(location.search).get("look"), hash = decodeURIComponent(location.hash.slice(1)) || kept.word;
      setLook(q && q in LOOKS && !matchMedia("(max-width: 699px)").matches ? (q as Look) : "mould");
      const start = hash && nodes.find((n) => n.word === hash || n.id === hash); if (start) pick(start.id);
    });
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") pick(null); };
    window.addEventListener("keydown", esc);
    return () => { clearTimeout(first); window.removeEventListener("keydown", esc); };
  }, [nodes, pick]);

  const links = useMemo(() => Object.fromEntries(works.map((w) => [w.id, { still: w.small, note: `${w.role}, ${w.year}` }])), [works]);
  // the mould's routes are only fetched when asked for
  const drawn = look && (look !== "mould" || plan);
  useEffect(() => {
    if (look === "mould") import("@/content/map.json").then((m) => setPlan(m.default as unknown as Plans));
  }, [look]);
  useEffect(() => {
    if (!look || !drawn) return;
    const h = (handle.current = mountMap(svg.current!, canvas.current, { nodes, joins, look, links, plans: plan, pick, over: setOver }));
    return () => { h.stop(); handle.current = null; };
  }, [nodes, joins, look, drawn, plan, links, pick]);

  useEffect(() => { handle.current?.hold(held); }, [held, look, drawn]);

  // The box goes where it covers fewest of the names it is about, the right
  // hand side first. The network moves its names clear of it instead.
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const b = box.current, map = svg.current?.parentElement; if (!b || !map) return;
    b.style.left = b.style.top = b.style.right = ""; if (look === "network" || map.clientWidth < 700) return;
    const m = map.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, lit = [...map.querySelectorAll(".n.on .hit")].map((e) => e.getBoundingClientRect());
    let best = [0, 0], least = Infinity;
    for (let x = m.right - 20 - w; x >= m.left + 8; x -= 20) for (let y = m.top + 14; y <= m.bottom - 44 - h; y += 24) {
      const n = lit.filter((r) => r.right > x - 6 && r.left < x + w + 6 && r.bottom > y - 6 && r.top < y + h + 6).length; if (n < least) { least = n; best = [x, y]; }
    }
    const web = b.offsetParent!.getBoundingClientRect(); b.style.right = "auto"; b.style.left = `${best[0] - web.left}px`; b.style.top = `${best[1] - web.top}px`;
  }, [held, look, drawn]);

  const node = nodes.find((n) => n.id === held), work = works.find((w) => w.id === held);
  const near = held ? nodes.filter((n) => joins.some(([a, b]) => (a === held && b === n.id) || (b === held && a === n.id))) : [];
  const names = (list: MapNode[]) => list.map((n, i) => (
    <span key={n.id}>
      {i > 0 && ", "}
      <button type="button" onClick={() => pick(n.id)} onPointerEnter={() => handle.current?.point(n.id)} onPointerLeave={() => handle.current?.point(null)}>{n.label}</button>
    </span>
  ));
  const nearWorks = near.filter((n) => n.type === "w"), nearRest = near.filter((n) => n.type !== "w");

  const years = [...new Set(works.map((w) => w.year.slice(0, 4)))].sort().reverse(), lit = over ?? held;

  return (
    <div className={`web web-${look}`}>
      <div className="web-list">
        {years.map((y) => (
          <div key={y}>
            <h2>{y}</h2>
            {works.filter((w) => w.year.startsWith(y)).map((w) => (
              <button type="button" key={w.id} className={w.id === lit ? "on" : undefined} aria-pressed={w.id === held} onClick={() => pick(w.id === held ? null : w.id)} onPointerEnter={() => handle.current?.point(w.id)} onPointerLeave={() => handle.current?.point(null)}>{w.name}</button>
            ))}
          </div>
        ))}
      </div>
      <div className={`web-map map-${look}`}>
        <canvas ref={canvas} aria-hidden />
        <svg ref={svg} role="group" aria-label="Map of the practice: works joined to kinds of work and techniques">
          <g data-lines />
          <g data-names />
          <g data-pics />
        </svg>
        <p className="looks">
          view as {(Object.keys(LOOKS) as Look[]).map((l) => (
            <button key={l} type="button" aria-pressed={l === look} onClick={() => { if (l === look) return; setLook(l); history.replaceState(null, "", l === "mould" ? location.pathname : `?look=${l}`); }}>{LOOKS[l]}</button>
          ))}
        </p>
        {look === "network" && <p className="zoom">
          <button type="button" onClick={() => handle.current?.closer(1.4)}>closer</button>
          <button type="button" onClick={() => handle.current?.closer(1 / 1.4)}>further</button>
          <button type="button" onClick={() => { if (held) pick(null); else handle.current?.whole(); }}>whole map</button>
        </p>}
      </div>
      {node && (
        <aside ref={box} className="about-this" aria-live="polite">
          <button type="button" className="shut" onClick={() => pick(null)}>close</button>
          {work ? (
            <>
              <h2><WorkLink href={work.url}>{work.name}</WorkLink></h2>
              {work.still && look !== "network" && <WorkLink href={work.url} tabIndex={-1} aria-hidden><img src={work.still} alt="" /></WorkLink>}
              <p className="soft">{work.role}. {work.year}</p>
              <p>{work.text}</p>
              {nearRest.length > 0 && <p>Joined to {names(nearRest)}</p>}
              <p><WorkLink href={work.url}>{work.url.startsWith("/work/") ? "Open the project" : work.url.startsWith("/") ? "See the CV" : "Visit the site"}</WorkLink></p>
            </>
          ) : (
            <>
              <h2>{node.label}</h2>
              {nearWorks.length > 0 && <p>{names(nearWorks)}</p>}
              {nearRest.length > 0 && <p>With {names(nearRest)}</p>}
              {node.word && <p><Link href={`/#${node.word}`}>See this work as pictures</Link></p>}
            </>
          )}
        </aside>
      )}
    </div>
  );
}
