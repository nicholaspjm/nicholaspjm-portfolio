"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import map from "@/content/map.json";
import { kept } from "./engine";
import { WorkLink } from "./work-link";

export interface MapWork { id: string; name: string; role: string; year: string; text: string; url: string; still: string | null }
export interface MapWord { id: string; name: string; works: string[] }

const SVG = "http://www.w3.org/2000/svg";
const ARTIST = "NM";
const at = Object.fromEntries(map.nodes.map((n) => [n.id, n]));
const edges = map.edges as [string, string, string][];
/** What a thing is joined to. The artist is joined to everything, so that is left out. */
const joined = (id: string) => edges.filter(([a, b]) => (a === id || b === id) && a !== ARTIST);
const other = (id: string) => joined(id).map(([a, b]) => (a === id ? b : a));

/**
 * The map: every work and every word it is filed under, joined by paths that
 * grow the way slime mould does, with well-used routes becoming thicker. Where
 * things sit is worked out ahead of time by scripts/make-map.mjs.
 *
 * Point at something and its paths show; press it and the map moves in on it.
 */
export function SlimeMap({ works, words }: { works: MapWork[]; words: MapWord[] }) {
  const [over, setOver] = useState<string | null>(null);
  const [held, setHeld] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null), tubes = useRef<SVGGElement>(null), hot = useRef<SVGGElement>(null), ring = useRef<SVGCircleElement>(null), panel = useRef<HTMLElement>(null);
  const v = useRef({ x: 0, y: 0, k: 1 }), dragged = useRef(false);
  const lit = over ?? held;
  const near = new Set(lit ? [lit, ...other(lit)] : []);
  const work = works.find((w) => w.id === held), word = words.find((w) => w.id === held);

  const apply = useCallback((glide = false) => {
    const w = world.current; if (!w) return;
    w.classList.toggle("glide", glide);
    w.style.transform = `translate(${v.current.x}px,${v.current.y}px) scale(${v.current.k})`;
  }, []);

  const whole = useCallback((glide = false) => {
    const b = box.current; if (!b) return;
    const w = b.clientWidth, h = b.clientHeight, k = Math.min(w / map.W, h / map.H);
    v.current = { k, x: (w - map.W * k) / 2, y: (h - map.H * k) / 2 };
    apply(glide);
  }, [apply]);

  const zoom = useCallback((f: number, x?: number, y?: number) => {
    const b = box.current; if (!b) return;
    const c = v.current, k = Math.min(3.5, Math.max(0.4, c.k * f)), px = x ?? b.clientWidth / 2, py = y ?? b.clientHeight / 2;
    v.current = { k, x: px - ((px - c.x) * k) / c.k, y: py - ((py - c.y) * k) / c.k };
    apply(x === undefined);
  }, [apply]);

  /** Brings a thing and all it is joined to into the space beside the panel. */
  const frame = useCallback((ids: string[]) => {
    const b = box.current; if (!b) return;
    const N = ids.map((i) => at[i]), x0 = Math.min(...N.map((n) => n.x - n.w / 2)), x1 = Math.max(...N.map((n) => n.x + n.w / 2)), y0 = Math.min(...N.map((n) => n.y - n.h / 2)), y1 = Math.max(...N.map((n) => n.y + n.h / 2));
    const w = b.clientWidth - 330, h = b.clientHeight - 60, k = Math.min(1.7, w / (x1 - x0), h / (y1 - y0));
    v.current = { k, x: 15 + w / 2 - ((x0 + x1) / 2) * k, y: 20 + h / 2 - ((y0 + y1) / 2) * k };
    apply(true);
  }, [apply]);

  const pick = useCallback((id: string | null) => {
    setHeld(id); setOver(null);
    // only a word is remembered between here and the front page
    kept.word = id && words.some((w) => w.id === id) ? id : null;
    try { history.replaceState(history.state, "", id ? "#" + id : location.pathname + location.search); } catch {}
    if (id) frame([id, ...other(id)]); else whole(true);
  }, [frame, whole, words]);

  useEffect(() => {
    const b = box.current!, g = tubes.current!, r = ring.current!, off = new AbortController(), signal = off.signal;
    map.tubes.forEach(([width, d]) => { const p = document.createElementNS(SVG, "path"); p.setAttribute("d", String(d)); p.setAttribute("stroke-width", String(width)); g.append(p); });

    const start = decodeURIComponent(location.hash.slice(1)) || kept.word;
    whole();
    let raf = requestAnimationFrame(() => { if (start && start !== ARTIST && at[start]) pick(start); });

    // the network spreads out from the centre, once
    const far = Math.hypot(map.W, map.H) / 2 + 20, t0 = performance.now(), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let grow = 0;
    const spread = (now: number) => {
      const q = calm ? 1 : Math.min(1, Math.max(0, now - t0) / 1800);
      r.setAttribute("r", String(far * q * (2 - q)));
      if (q < 1) grow = requestAnimationFrame(spread); else g.removeAttribute("clip-path");
    };
    grow = requestAnimationFrame(spread);

    // dragging moves it; two fingers, or a pinch on a trackpad, come closer
    const pt = new Map<number, [number, number]>(); let gap = 0;
    b.addEventListener("pointerdown", (e) => { pt.set(e.pointerId, [e.clientX, e.clientY]); dragged.current = false; gap = 0; }, { signal });
    window.addEventListener("pointermove", (e) => {
      const p = pt.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (!dragged.current && Math.hypot(dx, dy) < 5) return;
      dragged.current = true; b.classList.add("drag"); pt.set(e.pointerId, [e.clientX, e.clientY]);
      if (pt.size === 1) { v.current.x += dx; v.current.y += dy; apply(); }
      else { const [m, n] = [...pt.values()], d = Math.hypot(m[0] - n[0], m[1] - n[1]), o = b.getBoundingClientRect(); if (gap) zoom(d / gap, (m[0] + n[0]) / 2 - o.left, (m[1] + n[1]) / 2 - o.top); gap = d; }
    }, { signal });
    for (const t of ["pointerup", "pointercancel"] as const) window.addEventListener(t, (e) => { pt.delete(e.pointerId); gap = 0; b.classList.remove("drag"); }, { signal });
    b.addEventListener("wheel", (e) => { if (!e.ctrlKey) return; e.preventDefault(); const o = b.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * 0.01), e.clientX - o.left, e.clientY - o.top); }, { passive: false, signal });
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") pick(null); }, { signal });
    window.addEventListener("resize", () => whole(), { signal });
    return () => { off.abort(); cancelAnimationFrame(raf); cancelAnimationFrame(grow); raf = 0; g.replaceChildren(); };
  }, [apply, pick, whole, zoom]);

  // the paths of whatever is lit are drawn again on top
  useEffect(() => {
    const g = hot.current!; g.replaceChildren();
    if (lit) joined(lit).forEach(([, , d]) => { const p = document.createElementNS(SVG, "path"); p.setAttribute("d", d); g.append(p); });
  }, [lit]);

  const hover = (id: string) => ({
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === "mouse") setOver(id); },
    onPointerLeave: () => setOver(null),
    onFocus: (e: React.FocusEvent) => { if (e.target.matches(":focus-visible")) setOver(id); },
    onBlur: () => setOver(null),
  });
  const nameOf = (id: string) => at[id].label;
  const links = (ids: string[]) => ids.map((id, i) => (
    <span key={id}>
      {i > 0 && ", "}
      <button type="button" onClick={() => pick(id)}>{nameOf(id)}</button>
    </span>
  ));
  const years = [...new Set(works.map((w) => w.year))].sort().reverse();
  const inWord = word ? word.works : [], beside = word ? other(word.id).filter((o) => !inWord.includes(o)) : [];

  return (
    <div className="plan">
      <div className="plan-list">
        {years.map((y) => (
          <div key={y}>
            <h2>{y}</h2>
            {works.filter((w) => w.year === y).map((w) => (
              <button type="button" key={w.id} className={w.id === lit ? "on" : undefined} aria-pressed={w.id === held} onClick={() => pick(w.id)} {...hover(w.id)}>
                {nameOf(w.id)}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className={lit ? "slime busy" : "slime"} ref={box} onClick={(e) => { if (!dragged.current && !(e.target as Element).closest("button")) pick(null); }}>
        <div className="world" ref={world} style={{ width: map.W, height: map.H }}>
          <svg aria-hidden width={map.W} height={map.H}>
            <clipPath id="grown">
              <circle ref={ring} cx={at[ARTIST].x} cy={at[ARTIST].y} r={0} />
            </clipPath>
            <g ref={tubes} className="tubes" clipPath="url(#grown)" />
            <g ref={hot} className="hot" />
          </svg>
          {map.nodes.map((n) => {
            const style = { left: n.x, top: n.y, width: n.w, height: n.h };
            if (n.id === ARTIST) return <span key={n.id} className="n t" style={style}>{n.label}</span>;
            const still = works.find((w) => w.id === n.id)?.still;
            return (
              <button type="button" key={n.id} className={`n ${n.t}${near.has(n.id) ? " on" : ""}${n.id === lit ? " sel" : ""}`} style={style} aria-pressed={n.id === held} onClick={() => { if (!dragged.current) pick(n.id); }} {...hover(n.id)}>
                {still && <img src={still} alt="" draggable={false} style={{ width: map.PW, height: map.PH }} />}
                <span>{n.label}</span>
              </button>
            );
          })}
        </div>
        <p className="zoom">
          <button type="button" onClick={() => zoom(1.4)}>closer</button>
          <button type="button" onClick={() => zoom(1 / 1.4)}>further</button>
          <button type="button" onClick={() => pick(null)}>whole map</button>
        </p>
      </div>
      <aside ref={panel} className="about-this" hidden={!work && !word} aria-live="polite">
        <button type="button" className="shut" onClick={() => pick(null)}>close</button>
        {work && (
          <>
            <h2><WorkLink href={work.url}>{work.name}</WorkLink></h2>
            {work.still && <WorkLink href={work.url} tabIndex={-1} aria-hidden><img src={work.still} alt="" /></WorkLink>}
            <p className="soft">{work.role}. {work.year}</p>
            <p>{work.text}</p>
            <p>Filed under {links(other(work.id))}.</p>
            <p><WorkLink href={work.url}>{work.url.startsWith("/work/") ? "Open the project" : work.url.startsWith("/") ? "See the CV" : "Visit the site"}</WorkLink></p>
          </>
        )}
        {word && (
          <>
            <h2>{word.name}</h2>
            <p>{links(inWord)}.</p>
            {beside.length > 0 && word.id !== "touchdesigner" && <p>Made with {links(beside)}.</p>}
            <p><Link href={`/#${word.id}`}>See these as pictures</Link></p>
          </>
        )}
      </aside>
    </div>
  );
}
