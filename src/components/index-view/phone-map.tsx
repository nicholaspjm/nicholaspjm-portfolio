"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { MapNode } from "@/content/map";
import { calm, whenSmall } from "./phone-index";

/** The kinds of work, down the middle, in words that fit there. */
const WORDS: Record<string, string> = { "tour-visuals": "tours", "festival-stage-visuals": "festivals", "stage-lighting-design": "lighting", "music-videos-and-vfx": "music videos", "commercial-and-brand-work": "brands", "album-artwork": "artwork", "live-audiovisual-performance": "live sets", installations: "installations", "interactive-art": "interactive", "generative-art": "generative", "software-for-artists": "artists’ tools", "app-development": "apps", "web-development": "web", "workshops-and-talks": "teaching" };
/** Where the ring's short name is still too long, or says too little. */
const CALLED: Record<string, string> = { autumn: "autumn studies", organica: "abstracted organica", live: "live av sets", handclap: "hand clap", nu: "nū, saul williams" };
const f = (v: number) => v.toFixed(1);

/**
 * The map on a phone: every work down both sides, the kinds of work between
 * them, and a line for each join. Pressing any of them lights what it is joined
 * to. Left alone, it goes through the kinds one after another.
 */
export function PhoneMap({ nodes, joins, held, pick }: { nodes: MapNode[]; joins: [string, string][]; held: string | null; pick(id: string | null): void }) {
  const root = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), [turn, setTurn] = useState(-1);
  const words = useMemo(() => Object.keys(WORDS).map((id) => nodes.find((n) => n.id === id)!), [nodes]);
  const { left, right, wires } = useMemo(() => {
    const wires = joins.filter(([a, b]) => WORDS[b] && nodes.some((n) => n.id === a && n.type === "w"));
    // each work level with the words it is joined to, one side and then the other, so that few lines cross
    const level = (id: string) => { const at = wires.filter(([a]) => a === id).map(([, b]) => words.findIndex((w) => w.id === b)); return at.reduce((a, b) => a + b, 0) / at.length; };
    const all = nodes.filter((n) => n.type === "w").map((n) => ({ n, y: level(n.id) })).sort((a, b) => a.y - b.y).map((o) => o.n);
    return { left: all.filter((_, i) => i % 2 === 0), right: all.filter((_, i) => i % 2 === 1), wires };
  }, [nodes, joins, words]);

  useEffect(() => whenSmall(() => {
    const box = root.current!, draw = () => {
      if (!svg.current) return;
      const o = box.getBoundingClientRect(), at = (id: string) => { const b = box.querySelector(`[data-id="${CSS.escape(id)}"] span`)!.getBoundingClientRect(); return { l: b.left - o.left, r: b.right - o.left, y: (b.top + b.bottom) / 2 - o.top }; };
      const side = (list: MapNode[]) => list.map((n) => at(n.id)), past = [Math.max(...side(left).map((b) => b.r)) + 4, Math.min(...side(right).map((b) => b.l)) - 4], mid = words.map((w) => at(w.id)), inner = [Math.min(...mid.map((b) => b.l)) - 2, Math.max(...mid.map((b) => b.r)) + 2];
      // level until it is clear of the longest name, and level again once it is among the words
      [...svg.current.children].forEach((p, i) => {
        const [a, b] = wires[i], from = at(a), to = at(b), s = left.some((n) => n.id === a) ? 0 : 1, x = s ? from.l - 3 : from.r + 3, X = s ? to.r + 1 : to.l - 1, m = (past[s] + inner[s]) / 2;
        p.setAttribute("d", `M${f(x)},${f(from.y)}H${f(past[s])}C${f(m)},${f(from.y)} ${f(m)},${f(to.y)} ${f(inner[s])},${f(to.y)}H${f(X)}`);
      });
    };
    const sized = new ResizeObserver(draw); sized.observe(box); return () => sized.disconnect();
  }), [left, right, words, wires]);

  // it shows what it does until something is pressed
  useEffect(() => {
    if (held || calm()) return;
    const next = () => { if (!document.hidden) setTurn((t) => (t + 1) % words.length); }, first = setTimeout(next, 1500), then = setInterval(next, 2800);
    return () => { clearTimeout(first); clearInterval(then); };
  }, [held, words]);

  const lit = held ?? (turn >= 0 ? words[turn].id : null), kin = (id: string) => id === lit || wires.some(([a, b]) => (a === lit && b === id) || (b === lit && a === id));
  const name = (n: MapNode) => (
    <button type="button" key={n.id} data-id={n.id} data-name={n.label} className={lit && kin(n.id) ? "on" : undefined} aria-pressed={n.id === held} onClick={() => pick(n.id === held ? null : n.id)}><span>{WORDS[n.id] ?? CALLED[n.id] ?? n.short ?? n.label}</span></button>
  );
  return (
    <div className={`web-map map-lines${lit ? " lit" : ""}`} ref={root} role="group" aria-label="Map of the practice: works joined to kinds of work">
      <svg ref={svg} aria-hidden>{wires.map(([a, b]) => <path key={`${a}>${b}`} pathLength={1} className={lit === a || lit === b ? "on" : undefined} />)}</svg>
      <div>{left.map(name)}</div>
      <div className="kinds">{words.map(name)}</div>
      <div>{right.map(name)}</div>
    </div>
  );
}
