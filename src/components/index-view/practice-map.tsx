"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { MapNode } from "@/content/map";
import { kept } from "./engine";
import { LOOKS, mountMap, type Look, type MapHandle } from "./practice-engine";
import { WorkLink } from "./work-link";

export interface MapWork { id: string; name: string; role: string; year: string; text: string; url: string; still: string | null }

/**
 * The map: the whole practice as names. They lean with the cursor and can be
 * pulled about; pressing one gathers everything it is joined to around it.
 */
export function PracticeMap({ nodes, joins, works }: { nodes: MapNode[]; joins: [string, string][]; works: MapWork[] }) {
  const svg = useRef<SVGSVGElement>(null), panel = useRef<HTMLElement>(null), handle = useRef<MapHandle | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const [look, setLook] = useState<Look | null>(null);

  const pick = useCallback((id: string | null) => {
    setHeld(id); kept.word = nodes.find((x) => x.id === id)?.word ?? null;
  }, [nodes]);

  // what the address asks for: a look, and a name to start on
  useEffect(() => {
    const first = setTimeout(() => {
      const q = new URLSearchParams(location.search).get("look"), hash = decodeURIComponent(location.hash.slice(1)) || kept.word;
      setLook(LOOKS.find((l) => l === q) ?? "labels");
      const start = hash && nodes.find((n) => n.word === hash || n.id === hash); if (start) pick(start.id);
    });
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") pick(null); };
    window.addEventListener("keydown", esc);
    return () => { clearTimeout(first); window.removeEventListener("keydown", esc); };
  }, [nodes, pick]);

  useEffect(() => {
    if (!look) return;
    const h = (handle.current = mountMap(svg.current!, nodes, joins, look, pick));
    return () => { h.stop(); handle.current = null; };
  }, [nodes, joins, look, pick]);

  // after the panel is on the page, so the names can keep clear of it
  useEffect(() => { handle.current?.hold(held, panel.current); }, [held, look]);

  const node = nodes.find((n) => n.id === held), work = works.find((w) => w.id === held);
  const near = held ? nodes.filter((n) => joins.some(([a, b]) => (a === held && b === n.id) || (b === held && a === n.id))) : [];
  const links = (list: MapNode[]) => list.map((n, i) => (
    <span key={n.id}>
      {i > 0 && ", "}
      <button type="button" onClick={() => pick(n.id)} onPointerEnter={() => handle.current?.point(n.id)} onPointerLeave={() => handle.current?.point(null)}>{n.label}</button>
    </span>
  ));
  const nearWorks = near.filter((n) => n.type === "w"), nearRest = near.filter((n) => n.type !== "w");

  return (
    <div className={`web web-${look}`}>
      <svg ref={svg} role="group" aria-label="Map of the practice: works joined to kinds of work, tools, stages and press">
        <g data-lines />
        <g data-names />
      </svg>
      {/* only while choosing between them */}
      {!node && (
        <p className="looks">
          {LOOKS.map((l) => (
            <button key={l} type="button" aria-pressed={l === look} onClick={() => { setLook(l); history.replaceState(null, "", `?look=${l}`); }}>{l}</button>
          ))}
        </p>
      )}
      {node && (
        <aside ref={panel} className="about-this" aria-live="polite">
          <button type="button" className="shut" onClick={() => pick(null)}>close</button>
          {work ? (
            <>
              <h2><WorkLink href={work.url}>{work.name}</WorkLink></h2>
              {work.still && <WorkLink href={work.url} tabIndex={-1} aria-hidden><img src={work.still} alt="" /></WorkLink>}
              <p className="soft">{work.role}. {work.year}</p>
              <p>{work.text}</p>
              <p><WorkLink href={work.url}>{work.url.startsWith("/work/") ? "Open the project" : work.url.startsWith("/") ? "See the CV" : "Visit the site"}</WorkLink></p>
            </>
          ) : (
            <>
              <h2>{node.label}</h2>
              {nearWorks.length > 0 && <p>{links(nearWorks)}</p>}
              {nearRest.length > 0 && <p className="soft">Also joined to {links(nearRest)}</p>}
              {node.word && <p><Link href={`/#${node.word}`}>See this work as pictures</Link></p>}
            </>
          )}
        </aside>
      )}
    </div>
  );
}
