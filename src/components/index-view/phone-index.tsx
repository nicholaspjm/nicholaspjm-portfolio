"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import type { MapNode } from "@/content/map";
import { PhoneMap } from "./phone-map";
import { WorkLink } from "./work-link";

export interface PhoneWork {
  id: string; name: string;
  /** with what it was, for where there is no sentence beside it */
  full: string;
  role: string; year: string; text: string; url: string;
  pic: string | null; set: string;
  /** width over height */
  shape: number;
  clip: string | null;
}
export interface PhoneKind { id: string; name: string; works: string[] }

/** The words over the pictures, and the kinds of work under each. */
const WORDS: [string, string[]][] = [
  ["tours", ["tour-visuals"]], ["festivals", ["festival-stage-visuals"]], ["music videos", ["music-videos-and-vfx"]],
  ["installations", ["installations", "interactive-art"]], ["live sets", ["live-audiovisual-performance"]],
  ["software", ["app-development", "web-development", "software-for-artists"]], ["teaching", ["workshops-and-talks"]],
];

/** The front page on a phone: the map, and under it all of the work. */
export function PhoneIndex({ works, kinds, nodes, all }: { works: PhoneWork[]; kinds: PhoneKind[]; nodes: MapNode[]; all: MapNode[] }) {
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  // what the list is cut down to: a word, and the works under it
  const [only, setOnly] = useState<{ word: string; ids: string[] } | null>(null);
  useEffect(() => films(root.current!), []);
  useEffect(() => { dispatchEvent(new Event("scroll")); }, [only]);
  const under = (ids: string[]) => kinds.filter((k) => ids.includes(k.id)).flatMap((k) => k.works);
  const cut = useCallback((k: PhoneKind | null) => {
    if (!k) return setOnly(null); const same = WORDS.find(([, ids]) => ids.length === 1 && ids[0] === k.id);
    setOnly({ word: same ? same[0] : k.name.toLowerCase(), ids: k.works });
  }, []);
  const see = useCallback((k: PhoneKind) => {
    cut(k); list.current!.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
  }, [cut]);
  const extra = only && !WORDS.some(([w]) => w === only.word);
  const word = (name: string, on: boolean, press: () => void) => <button key={name} type="button" aria-pressed={on} onClick={press}>{name}</button>;
  return (
    <div className="list" data-list ref={root}>
      <PhoneMap nodes={nodes} all={all} works={works} kinds={kinds} see={see} cut={cut} />
      <div className="works" ref={list}>
        <p className="sorts">
          {word("everything", !only, () => setOnly(null))}
          {WORDS.map(([name, ids]) => word(name, only?.word === name, () => setOnly({ word: name, ids: under(ids) })))}
          {extra && word(only.word, true, () => setOnly(null))}
        </p>
        {works.filter((w) => !only || only.ids.includes(w.id)).map((w) => (
          <WorkLink key={w.id} href={w.url} data-id={w.id} className="row">
            {w.pic && <span className="shot" data-clip={w.clip ?? undefined} style={{ aspectRatio: Math.max(1.33, w.shape) }}><img src={w.pic} srcSet={w.set} sizes="100vw" alt="" loading="lazy" decoding="async" /></span>}
            <b>{w.name}</b><i>{w.year}</i><span className="says">{w.text}</span>
          </WorkLink>
        ))}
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
