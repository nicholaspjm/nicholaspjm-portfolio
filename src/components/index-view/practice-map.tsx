"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { MapNode } from "@/content/map";
import { places } from "@/content/world";
import { kept } from "./engine";
import { LOOKS, mountMap, type Look, type MapHandle, type Plans } from "./practice-engine";
import { WorkLink } from "./work-link";
import { WorldMap } from "./world-map";

export interface MapWork { id: string; name: string; role: string; year: string; text: string; url: string; still: string | null; small: string | null }

/** The three ways of drawing the practice, and the world it has been shown in. */
type View = Look | "world";
const VIEWS: Record<View, string> = { ...LOOKS, world: "world" };

/** Each of the three has the same chance of being the first one seen, so that
 *  they can be compared (measure/README.md). It is kept for as long as the site is open
 *  in the tab, and nothing is stored: a view the visitor chose stays chosen. */
let opening: { look: View; by: "chance" | "choice" } | null = null;
const openWith = (look: View, by: "chance" | "choice") => (opening = { look, by });

/**
 * The map: the whole practice, with every work listed beside it, in three ways.
 * Pointing at a name, on the map or in the list, lights what it is joined to;
 * pressing it says what it is. A phone has the slime mould and the world.
 */
export function PracticeMap({ nodes, joins, works }: { nodes: MapNode[]; joins: [string, string][]; works: MapWork[] }) {
  const svg = useRef<SVGSVGElement>(null), canvas = useRef<HTMLCanvasElement>(null), handle = useRef<MapHandle | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [look, setLook] = useState<View | null>(null);
  const [by, setBy] = useState<"chance" | "choice" | undefined>();
  const [over, setOver] = useState<string | null>(null);
  const [plan, setPlan] = useState<Plans | null>(null);

  const pick = useCallback((id: string | null) => {
    setHeld(id); kept.word = nodes.find((x) => x.id === id)?.word ?? null;
  }, [nodes]);

  // what the address asks for: a look, and a name to start on
  useEffect(() => {
    const begin = setTimeout(() => {
      const q = new URLSearchParams(location.search).get("look"), hash = decodeURIComponent(location.hash.slice(1)) || kept.word;
      const all = Object.keys(LOOKS) as Look[];
      if (matchMedia("(max-width: 699px)").matches) setLook(q === "world" ? "world" : "mould");
      else {
        if (q && q in VIEWS) openWith(q as View, "choice");
        const { look: l, by: b } = opening ?? openWith(all[Math.floor(Math.random() * all.length)], "chance");
        setLook(l); setBy(b);
      }
      const start = hash && nodes.find((n) => n.word === hash || n.id === hash); if (start) pick(start.id);
    });
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") pick(null); };
    window.addEventListener("keydown", esc);
    return () => { clearTimeout(begin); window.removeEventListener("keydown", esc); };
  }, [nodes, pick]);

  const links = useMemo(() => Object.fromEntries(works.map((w) => [w.id, { still: w.small, note: `${w.role}, ${w.year}` }])), [works]);
  // where the names sit is only fetched when it is needed
  const world = look === "world", drawn = look && !world && (look === "ring" || plan);
  useEffect(() => {
    if (look && look !== "ring" && look !== "world") import("@/content/map.json").then((m) => setPlan(m.default as unknown as Plans));
  }, [look]);
  useEffect(() => {
    if (!look || look === "world" || !drawn) return;
    const h = (handle.current = mountMap(svg.current!, canvas.current, { nodes, joins, look, links, plans: plan, pick, over: setOver }));
    return () => { h.stop(); handle.current = null; };
  }, [nodes, joins, look, drawn, plan, links, pick]);

  useEffect(() => { handle.current?.hold(held); }, [held, look, drawn]);

  // The box goes where it covers fewest of the names it is about, the right
  // hand side first. The network moves its names clear of it instead.
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const b = box.current, map = b?.parentElement?.querySelector<HTMLElement>(".web-map"); if (!b || !map) return;
    b.style.left = b.style.top = b.style.right = ""; if (look === "network" || map.clientWidth < 700) return;
    const m = map.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, lit = [...map.querySelectorAll(".n.on .hit")].map((e) => e.getBoundingClientRect());
    let best = [0, 0], least = Infinity;
    for (let x = m.right - 20 - w; x >= m.left + 8; x -= 20) for (let y = m.top + 14; y <= m.bottom - 44 - h; y += 24) {
      const n = lit.filter((r) => r.right > x - 6 && r.left < x + w + 6 && r.bottom > y - 6 && r.top < y + h + 6).length; if (n < least) { least = n; best = [x, y]; }
    }
    const web = b.offsetParent!.getBoundingClientRect(); b.style.right = "auto"; b.style.left = `${best[0] - web.left}px`; b.style.top = `${best[1] - web.top}px`;
  }, [held, look, drawn]);

  const place = world ? places.find((p) => p.id === held) : undefined;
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
  // a place in the world lights every work shown there
  const there = world ? places.find((p) => p.id === lit)?.works : undefined;
  const been = work ? places.filter((p) => p.works.includes(work.id)) : [];
  const point = (id: string | null) => { if (world) setOver(id); else handle.current?.point(id); };

  const choose = (l: View) => { if (l === look) return; if (world || (l === "world" && !work)) pick(null); setOver(null); openWith(l, "choice"); setBy("choice"); setLook(l); history.replaceState(null, "", `?look=${l}`); };

  return (
    <div className={`web web-${look}`} data-look={look ?? undefined} data-by={by}>
      <div className="web-list">
        {years.map((y) => (
          <div key={y}>
            <h2>{y}</h2>
            {works.filter((w) => w.year.startsWith(y)).map((w) => (
              <button type="button" key={w.id} className={w.id === lit || there?.includes(w.id) ? "on" : undefined} aria-pressed={w.id === held} onClick={() => pick(w.id === held ? null : w.id)} onPointerEnter={() => point(w.id)} onPointerLeave={() => point(null)}>{w.name}</button>
            ))}
          </div>
        ))}
      </div>
      <div className="web-side">
      <div className="looks" role="group" aria-label="Ways of drawing the map">
        {(Object.keys(VIEWS) as View[]).map((l) => <button key={l} type="button" data-look={l} aria-pressed={l === look} onClick={() => choose(l)}>{VIEWS[l]}</button>)}
      </div>
      {world ? <WorldMap on={lit && works.some((w) => w.id === lit) ? [lit] : []} held={over ? places.find((p) => p.id === over)?.id ?? null : place?.id ?? null} pick={pick} over={setOver} /> : <div className={`web-map map-${look}`}>
        <canvas ref={canvas} aria-hidden />
        <svg ref={svg} role="group" aria-label="Map of the practice: works joined to kinds of work and techniques">
          <g data-lines />
          <g data-names />
          <g data-pics />
        </svg>
        {look === "network" && <p className="zoom">
          <button type="button" onClick={() => handle.current?.closer(1.4)}>closer</button>
          <button type="button" onClick={() => handle.current?.closer(1 / 1.4)}>further</button>
          <button type="button" onClick={() => { if (held) pick(null); else handle.current?.whole(); }}>whole map</button>
        </p>}
      </div>}
      </div>
      {world && (
        <dl className="world-list">
          {places.map((p) => (
            <div key={p.id}>
              <dt>{p.name}</dt>
              <dd>
                {p.works.map((id) => works.find((w) => w.id === id)!).map((w) => <span key={w.id}><WorkLink href={w.url}>{w.name}</WorkLink></span>)}
                {p.also?.map((t) => <span key={t}>{t}</span>)}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {place && (
        <aside ref={box} className="about-this" aria-live="polite">
          <button type="button" className="shut" onClick={() => pick(null)}>close</button>
          <h2>{place.name}</h2>
          {place.works.map((id) => works.find((w) => w.id === id)!).map((w) => <p key={w.id}><WorkLink href={w.url}>{w.name}</WorkLink>, {w.year}</p>)}
          {place.also?.map((t) => <p key={t}>{t}</p>)}
        </aside>
      )}
      {node && (
        <aside ref={box} className="about-this" aria-live="polite">
          <button type="button" className="shut" onClick={() => pick(null)}>close</button>
          {work ? (
            <>
              <h2><WorkLink href={work.url}>{work.name}</WorkLink></h2>
              {work.still && look !== "network" && <WorkLink href={work.url} tabIndex={-1} aria-hidden><img src={work.still} alt="" /></WorkLink>}
              <p className="soft">{work.role}. {work.year}</p>
              <p>{work.text}</p>
              {!world && nearRest.length > 0 && <p>Joined to {names(nearRest)}</p>}
              {world && been.length > 0 && <p>Shown in {been.map((p, i) => <span key={p.id}>{i > 0 && ", "}<button type="button" onClick={() => pick(p.id)}>{p.name}</button></span>)}</p>}
              <p><WorkLink href={work.url}>{work.url.startsWith("/") ? "Open the project" : "Visit the site"}</WorkLink></p>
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
