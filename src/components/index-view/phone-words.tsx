"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import type { PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

/**
 * Only the names, as links. Touch one and everything else goes: its picture,
 * and the one word where it was. A finger moved over the page feels for the
 * others. The word goes to the work, and a tap beside it brings the page back.
 */
export function PhoneWords({ works }: { works: PhoneWork[] }) {
  const page = useRef<HTMLParagraphElement>(null), [on, setOn] = useState<{ i: number; x: number; y: number } | null>(null), hand = useRef<{ x: number; y: number; moved: boolean; open: boolean } | null>(null);
  // the press that brought the word up is not a press on it
  const word = useRef(false);
  useEffect(() => {
    if (!page.current?.offsetParent || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const t = setTimeout(() => works.forEach((w) => { if (w.pic) new Image().src = w.pic; }), 1500); return () => clearTimeout(t);
  }, [works]);
  const feel = (x: number, y: number) => {
    let n = 0, d = Infinity, at = { x: 0, y: 0 };
    page.current!.querySelectorAll("a").forEach((e, i) => { const b = e.getBoundingClientRect(), g = Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom) * 1.5); if (g < d) { d = g; n = i; at = { x: b.left, y: b.top }; } });
    setOn((o) => (o?.i === n ? o : { i: n, ...at }));
  };
  const w = on && works[on.i];
  const touch = {
    onPointerDown: (e: React.PointerEvent) => { if ((word.current = !!on && !!(e.target as Element).closest(".word"))) return; hand.current = { x: e.clientX, y: e.clientY, moved: false, open: !!on }; if (!on) feel(e.clientX, e.clientY); },
    onPointerMove: (e: React.PointerEvent) => { const h = hand.current; if (!h) return; if (Math.hypot(e.clientX - h.x, e.clientY - h.y) > 8) h.moved = true; if (h.moved) feel(e.clientX, e.clientY); },
    onPointerUp: () => { const h = hand.current; hand.current = null; if (h?.open && !h.moved) setOn(null); },
    onPointerCancel: () => { hand.current = null; },
  };
  return (
    <div className="as-words one" {...touch}>
      <p ref={page}>{works.map((x) => <span key={x.id}><WorkLink href={x.url} data-id={x.id} draggable={false} onClick={(e) => { if (e.detail) e.preventDefault(); }}>{x.short}</WorkLink> </span>)}</p>
      {w && (
        <div className="over" style={w.pic ? { backgroundImage: `url("${w.pic}")` } : undefined}>
          {w.pic && <img key={w.id} src={w.pic} srcSet={w.set} sizes="100vw" alt="" draggable={false} />}
          <WorkLink href={w.url} data-id={w.id} className="word" draggable={false} onClick={(e) => { if (e.detail && !word.current) e.preventDefault(); }} style={{ left: on.x, top: on.y }}>{w.short}</WorkLink>
        </div>
      )}
    </div>
  );
}
