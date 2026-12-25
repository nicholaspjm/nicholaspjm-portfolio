"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { MapNode } from "@/content/map";
import { places, tours } from "@/content/world";
import { Now } from "./now";
import { halves } from "@/content/works";
import { kept } from "./engine";
import { LOOKS, mountMap, type Look, type MapHandle, type Plans } from "./practice-engine";
import { TryBar, useTried } from "./try-bar";
import { WorkLink } from "./work-link";
import { PHONE } from "./world-engine";
import { WorldMap } from "./world-map";

export interface MapWork { id: string; name: string; role: string; year: string; text: string; url: string; still: string | null; small: string | null }

/** The three ways of drawing the practice, and the world it has been shown in. */
type View = Look | "world";
const VIEWS: Record<View, string> = { ...LOOKS, world: "world" };

const tourIds = Object.keys(tours);

/** Each of the three has the same chance of being the first one seen, so that
 *  they can be compared (measure/README.md). It is kept for as long as the site is open
 *  in the tab, and nothing is stored: a view the visitor chose stays chosen. */
const small = () => matchMedia(PHONE).matches;
let opening: { look: View; by: "chance" | "choice" } | null = null;
/** On a phone the map opens with one place already showing its work, which is how anyone knows what the marks are. Once a visit. */
const PREVIEW = "coachella";
let previewed = false;
const openWith = (look: View, by: "chance" | "choice") => (opening = { look, by });

/**
 * The map: the whole practice, with every work listed beside it, in three ways.
 * Pointing at a name, on the map or in the list, lights what it is joined to;
 * pressing it says what it is. A phone has the world alone, open on one
 * place and still until it is touched, with the places listed under it: its front page is already the slime
 * mould, and the others need a wide window.
 */
export function PracticeMap({ nodes, joins, works }: { nodes: MapNode[]; joins: [string, string][]; works: MapWork[] }) {
  const svg = useRef<SVGSVGElement>(null), canvas = useRef<HTMLCanvasElement>(null), handle = useRef<MapHandle | null>(null);
  const [held, setHeld] = useState<string | null>(null), [given, setGiven] = useState(false);
  const [look, setLook] = useState<View | null>(null);
  const [by, setBy] = useState<"chance" | "choice" | undefined>();
  const [over, setOver] = useState<string | null>(null);
  const [plan, setPlan] = useState<Plans | null>(null), radial = useTried("radial"), ground = useTried("names"), organic = useTried("organic"), shape = look === "ring" ? radial : ground, [turn, setTurn] = useState(-1);

  const pick = useCallback((id: string | null) => {
    setHeld(id); setGiven(false); kept.word = nodes.find((x) => x.id === id)?.word ?? null;
  }, [nodes]);

  // what the address asks for: a look, and a name to start on
  useEffect(() => {
    const begin = setTimeout(() => {
      const q = new URLSearchParams(location.search).get("look"), hash = decodeURIComponent(location.hash.slice(1)) || kept.word;
      const all = Object.keys(LOOKS) as Look[];
      const phone = small(); if (phone) setLook("world");
      else {
        if (q && q in VIEWS) openWith(q as View, "choice");
        const { look: l, by: b } = opening ?? openWith(all[Math.floor(Math.random() * all.length)], "chance");
        setLook(l); setBy(b);
      }
      const start = hash && nodes.find((n) => n.word === hash || n.id === hash); if (start && (!phone || places.some((p) => p.works.includes(start.id)))) pick(start.id);
      else if (phone && !previewed) { setHeld(PREVIEW); setGiven(true); }
      if (phone) previewed = true;
    });
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") pick(null); };
    window.addEventListener("keydown", esc);
    return () => { clearTimeout(begin); window.removeEventListener("keydown", esc); };
  }, [nodes, pick]);

  const links = useMemo(() => Object.fromEntries(works.map((w) => [w.id, { still: w.small, note: `${w.role}, ${w.year}`, text: w.text }])), [works]);
  // where the names sit is only fetched when it is needed
  const world = look === "world", drawn = look && !world && (look === "ring" || plan);
  useEffect(() => {
    if (look && look !== "ring" && look !== "world") import("@/content/map.json").then((m) => setPlan(m.default as unknown as Plans));
  }, [look]);
  useEffect(() => {
    if (!look || look === "world" || !drawn) return;
    const h = (handle.current = mountMap(svg.current!, canvas.current, { nodes, joins, look, links, plans: plan, shape, opens: organic === 2, pick, over: setOver }));
    return () => { h.stop(); handle.current = null; };
  }, [nodes, joins, look, drawn, plan, links, pick, shape, organic]);

  useEffect(() => { handle.current?.hold(held); }, [held, look, drawn]);

  // The box goes where it covers fewest of the names it is about, the right
  // hand side first. The network moves its names clear of it instead.
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const b = box.current, map = b?.parentElement?.querySelector<HTMLElement>(".web-map"); if (!b || !map) return;
    b.style.left = b.style.top = b.style.right = b.style.bottom = "";
    if (small() || look === "network" || look === "world") return;
    const m = map.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, lit = [...map.querySelectorAll(".n.on .hit, .pic")].map((e) => e.getBoundingClientRect());
    let best = [0, 0], least = Infinity;
    for (let x = m.right - 20 - w; x >= m.left + 8; x -= 20) for (let y = m.top + 14; y <= m.bottom - 44 - h; y += 24) {
      const n = lit.filter((r) => r.right > x - 6 && r.left < x + w + 6 && r.bottom > y - 6 && r.top < y + h + 6).length; if (n < least) { least = n; best = [x, y]; }
    }
    const web = b.offsetParent!.getBoundingClientRect(); b.style.right = "auto"; b.style.left = `${best[0] - web.left}px`; b.style.top = `${best[1] - web.top}px`;
  }, [held, look, drawn]);

  /** On a phone the work at a place is beside it on the globe, and goes with it when that is turned. */
  const beside = useCallback((x: number, y: number, seen: boolean) => {
    const b = box.current, map = b?.parentElement?.querySelector(".map-world"); if (!b || !map || !small()) return;
    const m = map.getBoundingClientRect(), web = b.offsetParent!.getBoundingClientRect(), w = b.offsetWidth, gap = 13, left = b.dataset.side === "left";
    // to the right of it, unless there is no room; not to and fro when it is about halfway
    const side = x > m.width / 2 + (left ? 4 : 16) && x - gap - w > 0 ? "left" : "right"; b.dataset.side = side;
    b.style.left = `${Math.round(m.left - web.left + (side === "left" ? x - gap - w : x + gap))}px`; b.style.top = `${Math.round(m.top - web.top + Math.max(18, y) - 18)}px`;
    b.style.visibility = seen && (side === "left" || x + gap + w < m.width + 1) ? "" : "hidden";
  }, []);

  const place = world ? places.find((p) => p.id === held) : undefined;
  // on a phone a place shows its work as a row of pictures, with whatever has none at the end of it
  const here = place ? place.works.map((id) => works.find((w) => w.id === id)!) : [], pictured = here.some((w) => w.still) && small();
  const seen = pictured ? [...here.filter((w) => w.still), ...here.filter((w) => !w.still)] : [];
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
  // left alone, the world turns, and the tours are drawn on it one at a time, but not on a phone
  const alone = world && !lit;
  useEffect(() => {
    if (!alone || small() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = () => { if (!document.hidden) setTurn((t) => (t + 1) % tourIds.length); }, first = setTimeout(next, 1200), then = setInterval(next, 18000);
    return () => { clearTimeout(first); clearInterval(then); };
  }, [alone]);
  // what is lit in the world: a place, or everywhere a work has been
  const shown = lit ? (works.some((w) => w.id === lit) ? lit : null) : world && turn >= 0 ? tourIds[turn] : null, areas = [...new Set(places.map((p) => p.area))];
  const lights = shown ? places.filter((p) => p.works.includes(shown)).map((p) => p.id) : lit ? [lit] : [];
  const point = (id: string | null) => { if (world) setOver(id); else handle.current?.point(id); };

  // on a phone the list is under the map, which is where what was pressed can be seen
  const from = (id: string) => { pick(id === held ? null : id); if (small()) scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };

  const choose = (l: View) => { if (l === look) return; if (world || (l === "world" && !work)) pick(null); setOver(null); openWith(l, "choice"); setBy("choice"); setLook(l); history.replaceState(null, "", `?look=${l}`); };

  return (
    <div className={`web web-${look}`} data-look={look ?? undefined} data-by={by} data-names={look === "mould" ? ground : undefined}>
      <div className="web-list">
        {world && (
          <div>
            <h2>Currently in</h2>
            <Now held={held} lights={lights} pick={from} over={setOver} />
          </div>
        )}
        {world && (
          <div className="tours">
            <h2>Tour visuals</h2>
            {tourIds.map((id) => <button type="button" key={id} data-id={id} className={id === shown ? "on" : undefined} aria-pressed={id === held} onClick={() => from(id)} onPointerEnter={() => setOver(id)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(id)} onBlur={() => setOver(null)}>{halves(works.find((w) => w.id === id)!.name)[0]}</button>)}
          </div>
        )}
        {world ? areas.map((a) => (
          <div key={a}>
            <h2>{a}</h2>
            {places.filter((p) => p.area === a).map((p) => (
              <button type="button" key={p.id} data-id={p.id} className={lights.includes(p.id) ? "on" : undefined} aria-pressed={p.id === held && !given} onClick={() => from(p.id)} onPointerEnter={() => setOver(p.id)} onPointerLeave={() => setOver(null)} onFocus={() => setOver(p.id)} onBlur={() => setOver(null)}>{p.name}</button>
            ))}
          </div>
        )) : years.map((y) => (
          <div key={y}>
            <h2>{y}</h2>
            {works.filter((w) => w.year.startsWith(y)).map((w) => (
              <button type="button" key={w.id} className={w.id === lit ? "on" : undefined} aria-pressed={w.id === held} onClick={() => pick(w.id === held ? null : w.id)} onPointerEnter={() => point(w.id)} onPointerLeave={() => point(null)}>{halves(w.name)[0]}</button>
            ))}
          </div>
        ))}
      </div>
      <div className="web-side">
      <div className="looks" role="group" aria-label="Ways of drawing the map">
        {(Object.keys(VIEWS) as View[]).map((l) => <button key={l} type="button" data-look={l} aria-pressed={l === look} onClick={() => choose(l)}>{VIEWS[l]}</button>)}
      </div>
      {world ? <><WorldMap lit={lights} tour={shown} alone={alone} held={place?.id ?? null} pick={pick} over={setOver} beside={beside} /><TryBar what="world" /></> : <div className={`web-map map-${look}${look === "ring" && radial === 2 ? " was" : ""}`}>
        <canvas ref={canvas} aria-hidden />
        <svg ref={svg} role="group" aria-label="Map of the practice: works joined to kinds of work and techniques">
          <g data-lines />
          <g data-names />
          <g data-pics />
        </svg>
        {look === "ring" && <TryBar what="radial" />}
        {look === "mould" && <><TryBar what="organic" /><TryBar what="names" /></>}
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
        <aside ref={box} className="about-this beside" aria-live="polite">
          <button type="button" className="shut" onClick={() => pick(null)}>close</button>
          <h2>{place.name}</h2>
          {pictured && (
            <ul key={place.id} className={seen.length > 1 ? "seen many" : "seen"}>
              {seen.map((w) => (
                <li key={w.id} className={w.still ? undefined : "bare"}>
                  <WorkLink href={w.url}>{w.still && <img src={w.still} alt="" />}{w.name}</WorkLink>, {w.year}
                  {tours[w.id] && <button type="button" onClick={() => pick(w.id)}>Everywhere it went</button>}
                </li>
              ))}
            </ul>
          )}
          {!pictured && here.map((w) => <p key={w.id} onPointerEnter={() => setOver(w.id)} onPointerLeave={() => setOver(null)}><WorkLink href={w.url}>{w.name}</WorkLink>, {w.year}{tours[w.id] && <>. <button type="button" onClick={() => pick(w.id)}>Everywhere it went</button></>}</p>)}
          {place.also?.map((t) => <p key={t}>{t}</p>)}
        </aside>
      )}
      {node && (
        <aside ref={box} className="about-this" aria-live="polite">
          <button type="button" className="shut" onClick={() => pick(null)}>close</button>
          {work ? (
            <>
              <h2><WorkLink href={work.url}>{work.name}</WorkLink></h2>
              {work.still && look !== "network" && !(look === "mould" && organic === 2) && (!world || small()) && <WorkLink href={work.url} tabIndex={-1} aria-hidden><img src={work.still} alt="" /></WorkLink>}
              <p className="soft">{work.role}. {work.year}</p>
              {work.text && <p className="says">{work.text}</p>}
              {!world && nearRest.length > 0 && <p>Joined to {names(nearRest)}</p>}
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
