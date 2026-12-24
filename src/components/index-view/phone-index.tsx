"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from "react";
import { PhonePile } from "./phone-pile";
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

/** The front page on a phone: the pile, and under it all of the work. */
export function PhoneIndex({ shelves }: { shelves: PhoneShelf[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => films(root.current!), []);
  return (
    <div className="list" data-list ref={root}>
      <PhonePile works={shelves.flatMap((s) => s.works)} />
      <div className="works" id="all">
        {shelves.map((s) => {
          const pics = s.works.filter((w) => w.pic).length;
          // one large and the rest in pairs; when one is left over it is large too
          const wide = (i: number) => i === 0 || i >= pics || (pics % 2 === 0 && i === pics - 1);
          return (
            <section key={s.short}>
              <h2>{s.title}</h2>
              {s.works.map((w, i) => (
                <WorkLink key={w.id} href={w.url} data-id={w.id} className={`row${wide(i) ? " wide" : ""}${w.pic ? "" : " bare"}`}>
                  {w.pic && <span className="pic" data-clip={w.clip ?? undefined} style={wide(i) ? { aspectRatio: Math.max(1.33, w.shape) } : undefined}><img src={w.pic} srcSet={w.set} sizes={wide(i) ? "100vw" : "48vw"} alt="" loading="lazy" decoding="async" /></span>}
                  <b>{w.name}</b><i>{w.about}</i>
                </WorkLink>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const saving = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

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
