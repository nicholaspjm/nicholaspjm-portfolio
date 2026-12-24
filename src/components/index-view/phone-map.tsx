"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MapNode } from "@/content/map";
import type { PhoneKind, PhoneWork } from "./phone-index";
import { mountMap, type MapHandle, type Plan, type Plans } from "./practice-engine";
import { WorkLink } from "./work-link";

/** So many names are listed before the rest are left to the pictures. */
const MOST = 6;
/** Four ways of simplifying it, to compare on a phone before one is chosen. */
const WAYS = ["names", "kinds", "grown round", "opens"];
const trying = () => /^(localhost|127\.0\.0\.1)$|^nicholaspjm-test\./.test(location.hostname);

/** One kind of work in the middle and its works above and below, on roads that run together as they near it. */
function opened(kind: MapNode, works: MapNode[]): Plan {
  const W = 390, H = 540, across = works.length > 9 ? 2 : 1, rows = Math.ceil(works.length / across), above = Math.ceil(rows / 2), step = Math.min(64, (H / 2 - 44) / Math.max(1, above)), at: Plan["at"] = { [kind.id]: [W / 2, H / 2] }, routes: Plan["routes"] = {};
  works.forEach((w, i) => {
    const row = Math.floor(i / across), up = row % 2 === 0, away = Math.floor(row / 2) + 1, half = w.label.length * 3.7 + 10, side = across === 2 ? i % 2 : (row % 4 === 0 || row % 4 === 3 ? 0 : 1);
    // two to a row keep to their halves; one to a row leans to a side
    const lean = across === 2 ? 98 : 70 + (away % 3) * 22, x = Math.max(half, Math.min(W - half, W / 2 + (side ? lean : -lean))), y = H / 2 + (up ? -1 : 1) * (away * step + (across === 1 ? 10 : 6));
    at[w.id] = [x, y];
    const p: string[] = [], n = Math.max(6, Math.round(Math.hypot(x - W / 2, y - H / 2) / 7)), wave = 5 + (i % 3) * 3;
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t, e = Math.sin(t * Math.PI), X = u * u * u * x + 3 * u * u * t * x + 3 * u * t * t * (W / 2) + t * t * t * (W / 2), Y = u * u * u * y + 3 * u * u * t * (y + (H / 2 - y) * 0.45) + 3 * u * t * t * (y + (H / 2 - y) * 0.5) + t * t * t * (H / 2); p.push(`${(X + Math.sin(k * 0.55 + i) * wave * e).toFixed(1)},${(Y + Math.cos(k * 0.4 + i) * 3 * e).toFixed(1)}`); }
    routes[`${w.id}>${kind.id}`] = "M" + p.join("L");
  });
  return { W, H, at, routes };
}

/**
 * What a phone opens on: the slime mould, cut down until it fits one screen.
 * Pressing a name lights what it is joined to and says what it is, at whichever
 * end of the screen it is not.
 */
export function PhoneMap({ nodes, all, works, kinds, see, cut }: { nodes: MapNode[]; all: MapNode[]; works: PhoneWork[]; kinds: PhoneKind[]; see(kind: PhoneKind): void; cut(kind: PhoneKind | null): void }) {
  const root = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), canvas = useRef<HTMLCanvasElement>(null), handle = useRef<MapHandle | null>(null);
  const [plans, setPlans] = useState<Plans | null>(null), [way, setWay] = useState(3), [tries, setTries] = useState(false), [open, setOpen] = useState<string | null>(null), [held, setHeld] = useState<{ id: string; low: boolean } | null>(null);

  // only a phone needs any of this
  useEffect(() => {
    const small = matchMedia("(max-width: 899px)"), begin = () => {
      if (!small.matches) return; small.removeEventListener("change", begin);
      const q = Number(new URLSearchParams(location.search).get("way")); if (trying()) { setTries(true); if (q >= 1 && q <= WAYS.length) setWay(q - 1); }
      import("@/content/map.json").then((m) => setPlans(m.default as unknown as Plans));
    };
    const soon = setTimeout(begin); small.addEventListener("change", begin);
    return () => { clearTimeout(soon); small.removeEventListener("change", begin); };
  }, []);

  const alone = useMemo(() => {
    if (!plans) return null;
    const kind = open && nodes.find((n) => n.id === open), under = kinds.find((k) => k.id === open)?.works;
    if (kind && under) return { plan: opened(kind, under.map((id) => all.find((n) => n.id === id)!)), sizes: [15, 18] as [number, number], from: kind.id };
    return way === 0 ? { plan: plans.home, sizes: [13, 14.5] as [number, number], from: "touchdesigner" } : { plan: plans.kinds, sizes: [18, 18] as [number, number], from: "touchdesigner" };
  }, [plans, open, way, nodes, all, kinds]);

  const pick = useCallback((id: string | null) => {
    const kind = kinds.find((k) => k.id === id);
    if (way === 3) {
      // a kind opens into its works, and closes again
      if (kind && id !== "touchdesigner") { const next = open === id ? null : id; setHeld(null); setOpen(next); cut(next ? kind : null); return; }
    }
    const at = id && root.current?.querySelector(`.n[data-id="${CSS.escape(id)}"] .hit`)?.getBoundingClientRect();
    setHeld(id && at ? { id, low: at.top > innerHeight * 0.52 } : null);
  }, [kinds, way, open, cut]);
  useEffect(() => {
    if (!alone) return;
    const h = (handle.current = mountMap(svg.current!, canvas.current, { nodes: open ? all.map((n) => nodes.find((o) => o.id === n.id) ?? n) : nodes, joins: [], look: "mould", alone, shape: way === 2 ? 2 : 1, pick }));
    return () => { h.stop(); handle.current = null; };
  }, [nodes, all, alone, open, way, pick]);
  useEffect(() => { handle.current?.hold(held?.id ?? null); }, [held]);
  // it has nothing to say once the map is out of sight
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) setHeld(null); }, { rootMargin: "-70px 0px 0px" }); o.observe(root.current!);
    return () => o.disconnect();
  }, []);
  const go = (n: number) => { if (open) cut(null); setHeld(null); setOpen(null); setWay(n); };

  const work = works.find((w) => w.id === held?.id), kind = kinds.find((k) => k.id === held?.id);
  const under = kind ? kind.works.map((id) => works.find((w) => w.id === id)!) : [];
  return (
    <div className="land" ref={root}>
      {tries && <p className="ways">{WAYS.map((w, i) => <button type="button" key={w} aria-pressed={i === way} onClick={() => go(i)}>{i + 1} {w}</button>)}</p>}
      <div className="web-map map-mould" data-names={way === 2 ? 2 : 1}>
        <canvas ref={canvas} aria-hidden />
        <svg ref={svg} role="group" aria-label="Map of the practice: kinds of work and the works under them">
          <g data-lines />
          <g data-names />
          <g data-pics />
        </svg>
        {open && <button type="button" className="back" onClick={() => { setHeld(null); setOpen(null); cut(null); }}>back</button>}
      </div>
      {(work || kind) && (
        <aside className={`told${held!.low ? " up" : ""}`} aria-live="polite">
          <button type="button" className="shut" onClick={() => setHeld(null)}>close</button>
          {work && (
            <>
              {work.pic && <WorkLink href={work.url} data-id={work.id} tabIndex={-1} aria-hidden><img src={work.pic} alt="" /></WorkLink>}
              <h2><WorkLink href={work.url} data-id={work.id}>{work.name}</WorkLink></h2>
              <p className="soft">{work.role}. {work.year}</p>
              <p>{work.text}</p>
            </>
          )}
          {kind && (
            <>
              <h2>{kind.name}</h2>
              <p>{under.slice(0, MOST).map((w, i) => <span key={w.id}>{i > 0 && ", "}<WorkLink href={w.url} data-id={w.id}>{w.name}</WorkLink></span>)}{under.length > MOST && ` and ${under.length - MOST} more`}</p>
              <p><button type="button" onClick={() => { setHeld(null); see(kind); }}>{under.length === 1 ? "See it below" : `See all ${under.length} below`}</button></p>
            </>
          )}
        </aside>
      )}
    </div>
  );
}
