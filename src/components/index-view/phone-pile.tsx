"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { calm, type PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

/** Works whose pictures say what they are at a glance, in the order they open. */
const FIRST = ["xx", "ftc25", "chadstone", "murph", "forgotten", "nin", "mach1", "ryozenji"];
/** Its photograph is clearer than its film. */
const STILL = "ryozenji";
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

/**
 * The pile of pictures from the front page, for a phone. It holds still while
 * the page scrolls, and scrolling folds one picture away and opens the next.
 * A folded one can be tapped to go straight to it.
 */
export function PhonePile({ works }: { works: PhoneWork[] }) {
  const root = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), line = useRef<SVGPathElement>(null), draw = useRef(() => {});
  const list = FIRST.map((id) => works.find((w) => w.id === id)!), [on, setOn] = useState(0), w = list[on];

  useEffect(() => {
    const e = root.current!, s = stage.current!, pile = s.querySelector<HTMLElement>(".leaves")!, leaves = [...pile.children] as HTMLElement[], still = calm();
    let raf = 0, last = -1, p = -1, moved = 0, then = 0, W = 0, H = 0, open = 0, thin = 0, run = 0, from = 0, side = 0;
    const measure = () => {
      if (!e.offsetParent) { W = 0; return; }
      W = pile.clientWidth; H = pile.clientHeight; open = Math.min(W / 1.5, H * 0.56); thin = (H - open) / (leaves.length - 1); side = s.clientWidth;
      run = e.clientHeight - s.clientHeight; from = e.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(s).top);
      e.style.setProperty("--open", `${open}px`); last = -1; if (!raf) frame();
    };
    /** How far along, counted in pictures. It keeps to the finger, and once that stops it settles on the nearest one. */
    const along = () => { const p = Math.min(1, Math.max(0, (scrollY - from) / run)) * (leaves.length - 1), n = Math.floor(p); return still || performance.now() - moved > 90 ? Math.round(p) : n + ease((p - n - 0.2) / 0.6); };
    const frame = () => {
      raf = 0; if (!W) return;
      const to = along(), at = performance.now(), dt = Math.min(50, at - then); then = at;
      p = p < 0 || still || Math.abs(to - p) < 0.002 ? to : p + (to - p) * (1 - Math.exp(-dt / 65));
      if (p !== to || at - moved <= 90) raf = requestAnimationFrame(frame);
      if (p === last) return; last = p;
      let y = 0, mid = 0; const now = Math.round(p);
      leaves.forEach((leaf, i) => {
        const a = Math.max(0, 1 - Math.abs(i - p)), h = thin + (open - thin) * a;
        leaf.style.transform = `translateY(${y.toFixed(2)}px)`; leaf.style.height = `${(h + 0.5).toFixed(2)}px`; leaf.style.setProperty("--a", ease(a * 1.6).toFixed(3));
        const clip = list[i].clip; if (clip && i === now && list[i].id !== STILL) leaf.dataset.clip = clip; else delete leaf.dataset.clip;
        if (i === now) mid = y + h / 2; y += h;
      });
      setOn(now); join(mid);
    };
    /** The line from the open picture to its name. */
    const join = (mid: number) => {
      const name = s.querySelector<HTMLElement>(".said b")!, x0 = pile.offsetLeft + W + 1, x1 = side + 7, top = pile.offsetTop + mid, end = name.parentElement!.offsetTop + 13, stop = Math.min(name.offsetLeft + name.offsetWidth + 8, x1 - 14);
      line.current!.setAttribute("d", `M${x0} ${top}Q${x1} ${top} ${x1} ${top + 12}V${end - 12}Q${x1} ${end} ${x1 - 12} ${end}H${stop}`);
    };
    draw.current = () => { last = -1; if (!raf) frame(); };
    const soon = () => { moved = performance.now(); if (!raf) raf = requestAnimationFrame(frame); };
    const watch = new ResizeObserver(measure); watch.observe(s); addEventListener("scroll", soon, { passive: true });
    return () => { watch.disconnect(); removeEventListener("scroll", soon); cancelAnimationFrame(raf); };
    // the list never changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // a new name is a new length, so the line has further to go or less
  useEffect(() => draw.current(), [on]);

  const go = (i: number) => {
    const e = root.current!, s = stage.current!, from = e.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(s).top);
    scrollTo({ top: from + ((e.clientHeight - s.clientHeight) * i) / (list.length - 1), behavior: calm() ? "auto" : "smooth" });
  };

  return (
    <div className="pile" ref={root}>
      <div className="stage" ref={stage}>
        <div className="leaves">
          {list.map((x, i) => (
            <WorkLink key={x.id} href={x.url} data-id={x.id} className="leaf" aria-label={x.name} style={{ backgroundImage: `url("${x.strip}")` }}
              // a tap opens a folded picture; from a keyboard it is a link like any other
              onClick={(v) => { if (i !== on && v.detail) { v.preventDefault(); go(i); } }}>
              <img src={x.pic!} srcSet={x.set} sizes="100vw" alt="" decoding="async" />
            </WorkLink>
          ))}
        </div>
        <WorkLink href={w.url} data-id={w.id} className="said"><b>{w.name}</b><i>{w.about}</i></WorkLink>
        <a href="#all" className="skip">all work</a>
        <svg aria-hidden><path ref={line} /></svg>
      </div>
    </div>
  );
}
