"use client";

import { PhoneFigure } from "./phone-figure";
import { PhoneGrown } from "./phone-grown";
import { PhoneVine } from "./phone-vine";
import { TryBar, useTried } from "./try-bar";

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

/** The front page on a phone, which is a page of its own. Three to choose from for now. */
export function PhoneIndex({ shelves }: { shelves: PhoneShelf[] }) {
  const way = useTried("phone"), Way = [PhoneFigure, PhoneGrown, PhoneVine][way - 1];
  return (
    <div className="list" data-list>
      <Way shelves={shelves} />
      <TryBar what="phone" />
    </div>
  );
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The film nearest the middle of the screen plays, once things have stopped moving. */
export function films(root: HTMLElement) {
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saving || calm()) return;
  let on: HTMLElement | null = null, v: HTMLVideoElement | null = null, t: ReturnType<typeof setTimeout> | undefined;
  const stop = () => { if (v) { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); } v = on = null; };
  const look = () => {
    if (!root.offsetParent || document.hidden) return stop();
    const mid = innerHeight * 0.45;
    const far = (e: HTMLElement) => { const b = e.getBoundingClientRect(); return b.top > -b.height * 0.3 && b.bottom < innerHeight + b.height * 0.3 ? Math.abs((b.top + b.bottom) / 2 - mid) : Infinity; };
    const best = [...root.querySelectorAll<HTMLElement>("[data-clip]")].map((e) => ({ e, d: far(e) })).filter((x) => x.d < Infinity).sort((a, b) => a.d - b.d)[0]?.e ?? null;
    if (best === on) return; stop(); if (!best) return;
    on = best; const film = (v = document.createElement("video")); film.muted = film.loop = film.playsInline = true; film.style.opacity = "0"; film.onplaying = () => { film.style.opacity = ""; }; film.src = on.dataset.clip!; on.append(film); film.play().catch(() => {});
  };
  const soon = () => { clearTimeout(t); t = setTimeout(look, 400); };
  addEventListener("scroll", soon, { passive: true }); document.addEventListener("visibilitychange", soon); soon();
  return () => { removeEventListener("scroll", soon); document.removeEventListener("visibilitychange", soon); clearTimeout(t); stop(); };
}
