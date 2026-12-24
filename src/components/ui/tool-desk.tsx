"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type ReactNode } from "react";
import { TryBar, useTried } from "@/components/index-view/try-bar";
import { ToolDiagram, ToolMould, ToolRing } from "./tool-views";

export interface DeskTool { name: string; group: string; /** what it is for and where it runs */ uses: string[]; row: ReactNode; picture: string | null; shape: number }
/** Where each lies to begin with, and how wide it is, in hundredths of the desk. */
const SPOTS = [[2, 3, 46], [50, 0, 48], [28, 20, 50], [0, 34, 44], [55, 30, 43], [16, 52, 48], [47, 55, 50], [3, 70, 40], [34, 74, 38], [62, 77, 36], [22, 8, 34], [66, 14, 32]];

/**
 * The tools, and a picture of each lying on a desk beside them. Pointing at a
 * tool brings its picture to the top, pointing at a picture marks its tool, and
 * the pictures can be dragged about.
 */
export function ToolDesk({ tools }: { tools: DeskTool[] }) {
  // the ones without a picture start at the bottom of the pile
  const [pile, setPile] = useState(() => tools.map((_, i) => i).sort((a, b) => Number(!!tools[a].picture) - Number(!!tools[b].picture) || b - a));
  const [on, setOn] = useState<number | null>(null), [at, setAt] = useState<Record<number, [number, number]>>({}), held = useRef<{ i: number; x: number; y: number; from: [number, number] } | null>(null), desk = useRef<HTMLDivElement>(null);
  const way = useTried("tools"), Drawn = [null, ToolDiagram, ToolMould, ToolRing][way - 1];
  const lift = (i: number) => { setOn(i); setPile((p) => (p[p.length - 1] === i ? p : [...p.filter((n) => n !== i), i])); };
  const spot = (i: number): [number, number] => at[i] ?? [SPOTS[i % SPOTS.length][0], SPOTS[i % SPOTS.length][1]];
  return (
    <div className="with-desk">
      <div>
        {[...new Set(tools.map((t) => t.group))].map((g) => (
          <section key={g}>
            <h2>{g}</h2>
            <ul className="work-rows tool-rows">
              {tools.map((t, i) => t.group === g && <li key={t.name} className={i === on ? "on" : undefined} onPointerEnter={() => lift(i)} onPointerLeave={() => setOn(null)} onFocus={() => lift(i)}>{t.row}</li>)}
            </ul>
          </section>
        ))}
      </div>
      <div className={Drawn ? "desk drawn" : "desk"} ref={desk} aria-hidden>
        {Drawn ? <Drawn tools={tools} on={on} point={setOn} /> : tools.map((t, i) => (
          <div key={t.name} className={`sheet-of${i === on ? " on" : ""}`} style={{ left: `${spot(i)[0]}%`, top: `${spot(i)[1]}%`, width: `${SPOTS[i % SPOTS.length][2]}%`, aspectRatio: t.shape, zIndex: pile.indexOf(i) + 1 }}
            onPointerLeave={() => { if (!held.current) setOn(null); }}
            onPointerEnter={(e) => { if (e.pointerType === "mouse" && !held.current) setOn(i); }}
            onPointerDown={(e) => { lift(i); if (e.pointerType !== "mouse") return; held.current = { i, x: e.clientX, y: e.clientY, from: spot(i) }; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => { const h = held.current, b = desk.current; if (!h || h.i !== i || !b) return; setAt((a) => ({ ...a, [i]: [Math.max(-8, Math.min(82, h.from[0] + ((e.clientX - h.x) / b.clientWidth) * 100)), Math.max(-4, Math.min(88, h.from[1] + ((e.clientY - h.y) / b.clientHeight) * 100))] })); }}
            onPointerUp={() => { held.current = null; }} onPointerCancel={() => { held.current = null; }}>
            {t.picture ? <img src={t.picture} alt="" draggable={false} /> : <p>{t.name}<small>No image yet</small></p>}
          </div>
        ))}
      </div>
      <TryBar what="tools" />
    </div>
  );
}
