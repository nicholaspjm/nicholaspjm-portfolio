"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from "react";
import { PhoneFilm } from "./phone-film";
import { PhoneMould } from "./phone-mould";
import { PhoneStrings } from "./phone-strings";
import { TryBar, useTried } from "./try-bar";
import { WorkLink } from "./work-link";

export interface PhoneWork {
  id: string; name: string;
  /** a name that fits where there is little room */
  short: string;
  about: string; text: string; url: string;
  pic: string | null; set: string; strip: string | null;
  /** width over height */
  shape: number;
  whole?: boolean; clip: string | null;
}
export interface PhoneShelf { short: string; title: string; works: PhoneWork[] }

/** The front page on a phone: one thing to play with, and under it all of the work, one after another. */
export function PhoneIndex({ shelves }: { shelves: PhoneShelf[] }) {
  const way = useTried("phone"), Piece = [PhoneFilm, PhoneMould, PhoneStrings][way - 1], root = useRef<HTMLDivElement>(null);
  useEffect(() => films(root.current!), []);
  return (
    <div className="list" data-list>
      <Piece works={shelves.flatMap((s) => s.works)} />
      <div className="works" ref={root}>
        {shelves.map((s, n) => (
          <section key={s.short}>
            <h2>{s.title}</h2>
            {s.works.map((w, i) => (
              <WorkLink key={w.id} href={w.url} data-id={w.id} className={w.pic ? "row" : "row bare"}>
                {w.pic && <span className="pic" data-clip={w.clip ?? undefined} style={{ aspectRatio: Math.max(1.33, w.shape) }}><img src={w.pic} srcSet={w.set} sizes="100vw" alt="" loading={n || i ? "lazy" : undefined} decoding="async" /></span>}
                <b>{w.name}</b><i>{w.about}</i>
              </WorkLink>
            ))}
          </section>
        ))}
      </div>
      <TryBar what="phone" />
    </div>
  );
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const saving = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
/** The grain everything here is dithered with, from 0 to 1. */
export const grain = (x: number, y: number) => (52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1)) % 1;
export const inks = (e: Element) => { const s = getComputedStyle(e), rgb = (c: string) => c.match(/[\d.]+/g)!.slice(0, 3).map(Number); return { ink: rgb(s.color), paper: rgb(s.backgroundColor) }; };

/** Runs `frame` while the piece is on the screen, and says where the finger is. The page still scrolls under it. */
export function play(e: HTMLElement, frame: (dt: number, now: number) => void, touch: (x: number, y: number, first: boolean) => void, lift?: () => void) {
  let raf = 0, last = 0, seen = false;
  const tick = (now: number) => { raf = 0; if (!seen || document.hidden) return; frame(Math.min(0.05, (now - last) / 1000), now); last = now; raf = requestAnimationFrame(tick); };
  const go = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const watch = new IntersectionObserver(([x]) => { seen = x.isIntersecting; go(); }); watch.observe(e);
  const at = (x: number, y: number, first: boolean) => { const b = e.getBoundingClientRect(); touch(x - b.left, y - b.top, first); };
  const start = (v: TouchEvent) => at(v.touches[0].clientX, v.touches[0].clientY, true), move = (v: TouchEvent) => at(v.touches[0].clientX, v.touches[0].clientY, false), end = () => lift?.();
  // a narrow window on a computer has a mouse
  const over = (v: PointerEvent) => { if (v.pointerType === "mouse") at(v.clientX, v.clientY, v.type === "pointerenter"); };
  const on = { passive: true } as const; e.addEventListener("touchstart", start, on); e.addEventListener("touchmove", move, on); e.addEventListener("touchend", end); e.addEventListener("touchcancel", end); e.addEventListener("pointerenter", over); e.addEventListener("pointermove", over); e.addEventListener("pointerleave", end); document.addEventListener("visibilitychange", go);
  return () => { watch.disconnect(); cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", go); e.removeEventListener("touchstart", start); e.removeEventListener("touchmove", move); e.removeEventListener("touchend", end); e.removeEventListener("touchcancel", end); e.removeEventListener("pointerenter", over); e.removeEventListener("pointermove", over); e.removeEventListener("pointerleave", end); };
}

/** The film nearest the middle of the screen plays, once things have stopped moving. */
function films(root: HTMLElement) {
  if (saving() || calm()) return;
  let on: HTMLElement | null = null, v: HTMLVideoElement | null = null, t: ReturnType<typeof setTimeout> | undefined;
  const stop = () => { if (v) { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); } v = on = null; };
  const look = () => {
    if (!root.offsetParent || document.hidden) return stop();
    const mid = innerHeight * 0.5;
    const far = (e: HTMLElement) => { const b = e.getBoundingClientRect(); return b.top > -b.height * 0.3 && b.bottom < innerHeight + b.height * 0.3 ? Math.abs((b.top + b.bottom) / 2 - mid) : Infinity; };
    const best = [...root.querySelectorAll<HTMLElement>("[data-clip]")].map((e) => ({ e, d: far(e) })).filter((x) => x.d < Infinity).sort((a, b) => a.d - b.d)[0]?.e ?? null;
    if (best === on) return; stop(); if (!best) return;
    on = best; const film = (v = document.createElement("video")); film.muted = film.loop = film.playsInline = true; film.style.opacity = "0"; film.onplaying = () => { film.style.opacity = ""; }; film.src = on.dataset.clip!; on.append(film); film.play().catch(() => {});
  };
  const soon = () => { clearTimeout(t); t = setTimeout(look, 400); };
  addEventListener("scroll", soon, { passive: true }); document.addEventListener("visibilitychange", soon); soon();
  return () => { removeEventListener("scroll", soon); document.removeEventListener("visibilitychange", soon); clearTimeout(t); stop(); };
}
