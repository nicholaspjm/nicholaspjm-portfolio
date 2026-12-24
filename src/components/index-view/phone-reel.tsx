"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { calm, whenSmall, type PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

/**
 * The plain front page of a phone, one screen that never scrolls: every name down
 * the left, the pictures on a reel beside them. A finger drawn down the names
 * runs the reel; the reel can be drawn along too, and the names keep up.
 */
export function PhoneReel({ works }: { works: PhoneWork[] }) {
  const names = useRef<HTMLOListElement>(null), reel = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0), [held, setHeld] = useState<number | null>(null);
  const run = useRef<(i: number, now?: boolean) => void>(() => {});

  useEffect(() => whenSmall(() => {
    const r = reel.current!, items = [...r.children] as HTMLElement[], GAP = 3; let raf = 0, to = -1;
    const end = () => { cancelAnimationFrame(raf); raf = 0; to = -1; r.classList.remove("run"); };
    // the reel runs after the finger, quicker the further it has to go
    run.current = (i, now) => {
      to = Math.min(items[i].offsetTop - GAP, r.scrollHeight - r.clientHeight); r.classList.add("run"); setOn(i);
      if (now || calm()) { r.scrollTop = to; return end(); }
      let y = r.scrollTop; cancelAnimationFrame(raf);
      const step = () => { y += (to - y) * 0.24; r.scrollTop = y; if (Math.abs(to - y) < 0.8) { r.scrollTop = to; return end(); } raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
    };
    const look = () => { if (raf) return; const y = r.scrollTop + GAP + 40; let i = items.findIndex((e) => e.offsetTop + e.offsetHeight > y); if (i < 0) i = items.length - 1; setOn(i); };
    r.addEventListener("scroll", look, { passive: true }); r.addEventListener("pointerdown", end);
    return () => { end(); r.removeEventListener("scroll", look); r.removeEventListener("pointerdown", end); };
  }), []);

  // whichever name the finger is level with, wherever across the screen it has got to
  const level = (y: number) => { const all = [...names.current!.children]; let best = 0, d = Infinity; all.forEach((e, i) => { const b = e.getBoundingClientRect(), k = Math.abs((b.top + b.bottom) / 2 - y); if (k < d) { d = k; best = i; } }); return best; };
  const draw = (e: React.PointerEvent) => { const i = level(e.clientY); if (i === held) return; setHeld(i); run.current(i); };
  return (
    <div className="reel still">
      <ol
        ref={names}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); draw(e); }}
        onPointerMove={(e) => { if (held !== null) draw(e); }}
        onPointerUp={() => setHeld(null)}
        onPointerCancel={() => setHeld(null)}
      >
        {works.map((w, i) => (
          <li key={w.id} data-name={w.short} className={`${w.first && i ? "gap" : ""}${i === on ? " on" : ""}${i === held ? " lifted" : ""}`}>
            <button type="button" data-id={w.id} aria-current={i === on} onClick={(e) => { if (!e.detail) run.current(i); }}>{w.short}</button>
          </li>
        ))}
      </ol>
      <div className="pics" ref={reel} tabIndex={-1}>
        {works.map((w, i) => (
          <WorkLink key={w.id} href={w.url} data-id={w.id} className="row">
            {w.pic && <span className="shot" data-clip={w.clip ?? undefined} style={{ aspectRatio: Math.max(0.8, w.shape), backgroundImage: `url("${w.tiny}")` }}><img src={w.pic} srcSet={w.set} sizes="66vw" alt="" loading={i < 3 ? "eager" : "lazy"} decoding="async" /></span>}
            <b>{w.name}</b><i>{w.year}</i><span className="says">{w.text}</span>
          </WorkLink>
        ))}
      </div>
    </div>
  );
}
