"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { TryBar, useTried } from "./try-bar";
import { WorkLink } from "./work-link";

export interface PhoneWork { id: string; name: string; about: string; text: string; url: string; pic: string | null; set: string; whole?: boolean; clip: string | null }
export interface PhoneShelf { short: string; title: string; works: PhoneWork[] }

/**
 * The front page on a phone. There is no room there for words, works and
 * pictures side by side, so the pictures come first. Three ways, for now:
 *
 * 1 pictures: a large one, then two rows of two, and so on.
 * 2 stack: every work a slice of its picture; a press opens one.
 * 3 list: a small picture beside each name.
 */
export function PhoneIndex({ shelves }: { shelves: PhoneShelf[] }) {
  const way = useTried("phone"), root = useRef<HTMLDivElement>(null), [open, setOpen] = useState<string | null>(shelves[0].works[0].id), [here, setHere] = useState(shelves[0].short);
  useEffect(() => { const e = root.current!; return films(e); }, [way, open]);
  // which part of the list is on screen
  useEffect(() => {
    const e = root.current!; let raf = 0;
    const read = () => { raf = 0; if (!e.offsetParent) return; let now = shelves[0].short; e.querySelectorAll<HTMLElement>("[data-shelf]").forEach((h) => { if (h.getBoundingClientRect().top < innerHeight * 0.4) now = h.dataset.shelf!; }); setHere(now); };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); }; addEventListener("scroll", on, { passive: true }); return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [shelves]);
  const go = (s: string) => { const h = root.current!.querySelector(`[data-shelf="${s}"]`)!, bar = root.current!.querySelector<HTMLElement>(".jump")!; scrollTo({ top: h.getBoundingClientRect().top + scrollY - bar.offsetHeight - 6, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  // the one that was pressed stays where it is while the one that was open closes
  const press = (id: string, el: HTMLElement) => { const y = el.getBoundingClientRect().top, start = { left: 28 }; setOpen(open === id ? null : id); const hold = () => { const d = el.getBoundingClientRect().top - y; if (d) scrollBy({ top: d, behavior: "instant" }); if (start.left--) requestAnimationFrame(hold); }; requestAnimationFrame(hold); };
  return (
    <div className={`list as-${["pictures", "stack", "list"][way - 1]}`} data-list ref={root}>
      <div className="jump">
        {shelves.map((s) => <button type="button" key={s.short} data-jump={s.short} className={s.short === here ? "on" : undefined} onClick={() => go(s.short)}>{s.short}</button>)}
      </div>
      {shelves.map((s) => {
        const pics = s.works.filter((w) => w.pic).length;
        // one large and four small, over again; one left without a partner is large too
        const large = (i: number) => i % 5 === 0 || (i === pics - 1 && i % 5 % 2 === 1);
        return (
          <section key={s.short}>
            <h2 data-shelf={s.short}>{s.title}</h2>
            <div className="works">
              {s.works.map((w, i) => way === 2 ? (
                <div key={w.id} className={`slice${open === w.id ? " open" : ""}${w.pic ? "" : " bare"}`}>
                  <button type="button" data-id={w.id} aria-expanded={open === w.id} onClick={(e) => press(w.id, e.currentTarget)}>
                    {w.pic && <Pic w={w} sizes="100vw" film={open === w.id} />}
                    <b>{w.name}</b>
                  </button>
                  <div className="more"><div><p>{w.text}</p><p><WorkLink href={w.url} data-id={w.id}>see the project</WorkLink> <i>{w.about}</i></p></div></div>
                </div>
              ) : (
                <WorkLink key={w.id} data-id={w.id} href={w.url} className={`row${!w.pic ? " bare" : large(i) ? " large" : ""}`}>
                  {w.pic && <Pic w={w} sizes={way === 3 ? "110px" : large(i) ? "100vw" : "50vw"} film={way === 1} />}
                  <span><b>{w.name}</b><i>{w.about}</i></span>
                </WorkLink>
              ))}
            </div>
          </section>
        );
      })}
      <TryBar what="phone" />
    </div>
  );
}

function Pic({ w, sizes, film }: { w: PhoneWork; sizes: string; film: boolean }) {
  return <span className={w.whole ? "pic whole" : "pic"} data-clip={film ? w.clip ?? undefined : undefined}><img src={w.pic!} srcSet={w.set} sizes={sizes} alt="" loading="lazy" decoding="async" /></span>;
}

/** The picture nearest the middle of the screen moves, once the scrolling has stopped. */
function films(root: HTMLElement) {
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
  const soon = () => { clearTimeout(t); t = setTimeout(look, 350); };
  addEventListener("scroll", soon, { passive: true }); document.addEventListener("visibilitychange", soon); soon();
  return () => { removeEventListener("scroll", soon); document.removeEventListener("visibilitychange", soon); clearTimeout(t); stop(); };
}
