"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, useState } from "react";
import { Said, type PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

/** One picture on an empty page. Scrolling goes into it, and the next is there inside. */
export function PhoneZoom({ works: all }: { works: PhoneWork[] }) {
  const works = useMemo(() => all.filter((w) => w.pic), [all]), root = useRef<HTMLDivElement>(null), [on, setOn] = useState(0);
  useEffect(() => {
    const e = root.current!, pics = [...e.querySelectorAll<HTMLElement>(".pic")]; let raf = 0;
    const draw = () => {
      raf = 0; if (!e.offsetParent) return; const each = (e.offsetHeight - innerHeight) / (works.length - 1), at = Math.max(0, Math.min(works.length - 1, -e.getBoundingClientRect().top / each)), n = Math.floor(at), f = at - n;
      // it lingers where a picture is whole
      const t = n + f - (Math.sin(f * 6.2832) / 6.2832) * 0.85; setOn(Math.round(t));
      pics.forEach((p, i) => {
        const d = t - i; if (d < -1 || d > 1) { p.style.visibility = "hidden"; if (Math.abs(d) > 3) return; }
        const im = p.firstElementChild as HTMLImageElement; if (!im.src) { im.srcset = works[i].set; im.src = works[i].pic!; } if (d < -1 || d > 1) return;
        p.style.visibility = "visible"; p.style.opacity = Math.max(0, Math.min(1, d > 0 ? (0.82 - d) / 0.34 : (d + 1) / 0.25)).toFixed(3);
        p.style.transform = `scale(${Math.exp(d * (d > 0 ? 2 : 3.2)).toFixed(4)})`; p.style.pointerEvents = Math.abs(d) < 0.5 ? "" : "none";
      });
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    addEventListener("scroll", go, { passive: true }); const sized = new ResizeObserver(go); sized.observe(e); go();
    return () => { removeEventListener("scroll", go); sized.disconnect(); cancelAnimationFrame(raf); };
  }, [works]);
  return (
    <div className="as-zoom one" ref={root} style={{ height: `${works.length * 52}svh` }}>
      <div className="still">
        {works.map((w, i) => <WorkLink key={w.id} href={w.url} data-id={w.id} className="pic" tabIndex={-1} aria-hidden style={{ aspectRatio: w.shape, width: `min(74vw, calc(54svh * ${w.shape}))`, zIndex: i, visibility: i ? "hidden" : undefined }}><img alt="" sizes="100vw" /></WorkLink>)}
        <Said w={works[on]} />
      </div>
    </div>
  );
}
