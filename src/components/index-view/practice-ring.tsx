"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { MapNode } from "@/content/map";
import { kept } from "./engine";
import { mountMap } from "./practice-engine";

/**
 * The ring map, between the front page figure and the wall of pictures. A work
 * opens its page; a word cuts the wall down to what it gathers and goes there.
 * Everything in it is also in the figure above, so it is left out of the tab
 * order and out of what is read aloud.
 */
export function PracticeRing({ nodes, joins, urls }: { nodes: MapNode[]; joins: [string, string][]; urls: Record<string, string> }) {
  const svg = useRef<SVGSVGElement>(null), router = useRouter();
  useEffect(() => {
    const words = new Set(nodes.filter((n) => n.word).map((n) => n.id));
    const tell = (id: string | null) => { history.replaceState(history.state, "", id ? `#${id}` : location.pathname + location.search); dispatchEvent(new Event("hashchange")); };
    const map = mountMap(svg.current!, null, {
      nodes, joins, look: "ring", inside: true,
      pick(id) {
        const url = id && urls[id];
        if (!url) { if (id || kept.word) tell(id); if (id) document.querySelector("[data-wall]")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
        else if (/^https?:/.test(url)) window.open(url, "_blank", "noopener"); else router.push(url);
      },
    });
    const follow = () => map.hold(kept.word && words.has(kept.word) ? kept.word : null); follow();
    window.addEventListener("word", follow); window.addEventListener("hashchange", follow);
    return () => { window.removeEventListener("word", follow); window.removeEventListener("hashchange", follow); map.stop(); };
  }, [nodes, joins, urls, router]);
  return (
    <div className="ringed map-ring" aria-hidden>
      <svg ref={svg}><g data-lines /><g data-names /><g data-pics /></svg>
    </div>
  );
}
