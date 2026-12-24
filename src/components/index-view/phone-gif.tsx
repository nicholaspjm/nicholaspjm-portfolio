"use client";

import { useEffect, useRef, useState } from "react";
import { calm, Said, shots, type PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

/** Slow enough to be safe to look at: under three a second. */
const EACH = 420;

/**
 * One small picture that goes through all of the work, over and over. A touch
 * stops it, a finger moved sideways winds it, the picture goes to the work and
 * a tap beside it sets it off again.
 */
export function PhoneGif({ works: all }: { works: PhoneWork[] }) {
  const canvas = useRef<HTMLCanvasElement>(null), [on, setOn] = useState(0), [going, setGoing] = useState(true), [{ works, get }] = useState(() => { const works = all.filter((w) => w.pic); return { works, get: shots(works) }; });
  useEffect(() => { if (calm()) { const t = setTimeout(() => setGoing(false)); return () => clearTimeout(t); } }, []);
  useEffect(() => {
    if (!going || !canvas.current?.offsetParent) return; let dead = false;
    const t = setTimeout(() => { const next = () => { if (!dead) setOn((on + 1) % works.length); }; get(on + 1).then(next, next); }, EACH);
    return () => { dead = true; clearTimeout(t); };
  }, [going, on, works, get]);
  useEffect(() => { let dead = false; const cv = canvas.current!; get(on).then((im) => { if (dead) return; cv.width = im.naturalWidth; cv.height = im.naturalHeight; cv.getContext("2d")!.drawImage(im, 0, 0); cv.dataset.ready = "1"; }).catch(() => {}); if (canvas.current?.offsetParent) for (const n of [2, 3]) get(on + n).catch(() => {}); return () => { dead = true; }; }, [on, get]);
  const hand = useRef<{ x: number; from: number; moved: boolean; was: boolean } | null>(null), w = works[on];
  return (
    <div className="as-gif one"
      onPointerDown={(e) => { if ((e.target as Element).closest(".said")) return; hand.current = { x: e.clientX, from: on, moved: false, was: going }; setGoing(false); }}
      onPointerMove={(e) => { const h = hand.current; if (!h) return; const n = Math.round((e.clientX - h.x) / 13); if (Math.abs(e.clientX - h.x) > 9) h.moved = true; if (h.moved) setOn((((h.from + n) % works.length) + works.length) % works.length); }}
      onPointerUp={(e) => { const h = hand.current; if (h && !h.moved && !h.was && !(e.target as Element).closest(".frame")) setGoing(true); }}
      onPointerCancel={() => { hand.current = null; }}>
      <WorkLink href={w.url} data-id={w.id} className="frame" tabIndex={-1} aria-hidden draggable={false} style={{ aspectRatio: w.shape, width: `min(66vw, calc(48svh * ${w.shape}))` }} onClick={(e) => { const h = hand.current; hand.current = null; if (h && (h.moved || h.was)) e.preventDefault(); }}><canvas ref={canvas} /></WorkLink>
      <Said w={w} />
    </div>
  );
}
