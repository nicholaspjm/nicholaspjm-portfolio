"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from "react";
import { PhoneMould } from "./phone-mould";
import { NETS, PhoneNet } from "./phone-net";
import { WorkLink } from "./work-link";

export interface PhoneWork {
  id: string; name: string;
  /** as it is on the maps, where there is room for little else */
  short: string;
  /** what it was: the rest of its name */
  what: string;
  /** the month as well as the year, where that is known */
  month: string;
  role: string; year: string; text: string; url: string;
  pic: string | null; set: string;
  /** the picture pressed small, for while the real one is on its way */
  tiny: string | null;
  /** width over height */
  shape: number;
  clip: string | null;
  /** the first of a group */
  first: boolean;
}
/** A word anyone would know, and the works under it. */
export interface PhoneWord { id: string; name: string; works: string[] }

/** The mould is the phone's front page. The lines are kept to go on with, and only show on the test address and at home. */
const WAYS = [["A", "mould"], ...NETS.map((n, i) => [`C${i + 1}`, n])], KEEP = "npjm-phone";
const trying = () => /^(localhost|127\.0\.0\.1)$|^nicholaspjm-test\./.test(location.hostname);

export function PhoneIndex({ works, words }: { works: PhoneWork[]; words: PhoneWord[] }) {
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  const [way, setWay] = useState(0), [tries, setTries] = useState(false), [only, setOnly] = useState<PhoneWord | null>(null);
  useEffect(() => {
    if (!trying()) return;
    const t = setTimeout(() => { setTries(true); const n = Number(new URLSearchParams(location.search).get("way") ?? sessionStorage.getItem(KEEP) ?? 1); if (n > 1 && n <= WAYS.length) setWay(n - 1); });
    return () => clearTimeout(t);
  }, []);
  useEffect(() => films(root.current!), [way]);
  useEffect(() => { dispatchEvent(new Event("scroll")); }, [only]);
  const see = useCallback((w: PhoneWord | null) => { setOnly(w); list.current!.scrollIntoView({ behavior: calm() ? "auto" : "smooth" }); }, []);
  const go = (n: number) => { sessionStorage.setItem(KEEP, String(n + 1)); setOnly(null); scrollTo(0, 0); setWay(n); };
  const word = (name: string, on: boolean, press: () => void) => <button key={name} type="button" aria-pressed={on} onClick={press}>{name}</button>;
  return (
    <div className="list" data-list data-way={way ? "net" : "mould"} ref={root}>
      {way === 0 ? <PhoneMould works={works} words={words} see={see} cut={setOnly} /> : <PhoneNet key={way} net={NETS[way - 1]} works={works} words={words} see={see} cut={setOnly} />}
      <div className="works" ref={list}>
        <p className="sorts">
          {word("everything", !only, () => setOnly(null))}
          {words.map((w) => word(w.name, only?.id === w.id, () => setOnly(w)))}
        </p>
        {(only ? only.works.map((id) => works.find((w) => w.id === id)!) : works).map((w) => (
          <WorkLink key={w.id} href={w.url} data-id={w.id} className="row">
            {w.pic && <img src={w.pic} alt="" loading="lazy" decoding="async" />}
            <span><b>{w.name}</b><i>{w.year}</i><span className="says">{w.text || w.role}</span></span>
          </WorkLink>
        ))}
      </div>
      {tries && <p className="ways">{WAYS.map(([letter, name], i) => <button type="button" key={name} aria-pressed={i === way} onClick={() => go(i)}>{letter}{i === way && ` ${name}`}</button>)}</p>}
    </div>
  );
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Only a phone needs any of this: calls back once the window is one. */
export function whenSmall(begin: () => (() => void) | void) {
  const small = matchMedia("(max-width: 899px)"); let end: (() => void) | void;
  const look = () => { end?.(); end = undefined; if (small.matches) end = begin(); };
  look(); small.addEventListener("change", look);
  return () => { small.removeEventListener("change", look); end?.(); };
}
const saving = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/** The film nearest the middle of the screen plays, once things have stopped moving. */
function films(root: HTMLElement) {
  if (saving() || calm()) return;
  let on: HTMLElement | null = null, v: HTMLVideoElement | null = null, t: ReturnType<typeof setTimeout> | undefined;
  const stop = () => { if (v) { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); } v = on = null; };
  const look = () => {
    if (!root.offsetParent || document.hidden) return stop();
    const mid = innerHeight * 0.5;
    const far = (e: HTMLElement) => { const b = e.getBoundingClientRect(); return b.top > -b.height * 0.3 && b.bottom < innerHeight + b.height * 0.3 && b.right > 40 && b.left < innerWidth - 40 ? Math.hypot((b.top + b.bottom) / 2 - mid, ((b.left + b.right - innerWidth) / 2) * 0.5) : Infinity; };
    const best = [...root.querySelectorAll<HTMLElement>("[data-clip]")].map((e) => ({ e, d: far(e) })).filter((x) => x.d < Infinity).sort((a, b) => a.d - b.d)[0]?.e ?? null;
    if (best === on && v?.isConnected) return; stop(); if (!best) return;
    on = best; const film = (v = document.createElement("video")); film.muted = film.loop = film.playsInline = true; film.style.opacity = "0"; film.onplaying = () => { film.style.opacity = ""; }; film.src = on.dataset.clip!; on.append(film); film.play().catch(() => {});
  };
  const soon = () => { clearTimeout(t); t = setTimeout(look, 400); };
  // caught on the way down, so that a row of pictures counts as well as the page
  addEventListener("scroll", soon, { passive: true, capture: true }); document.addEventListener("visibilitychange", soon); soon();
  return () => { removeEventListener("scroll", soon, { capture: true }); document.removeEventListener("visibilitychange", soon); clearTimeout(t); stop(); };
}
