"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { site } from "@/content/site";
import { MouldPatch } from "./mould-patch";
import type { PhoneWord, PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

/** What is on the first screen, in hundredths of it each way. */
interface Place { x: number; y: number; /** what it is joined to besides the name */ to?: string[]; /** a work, by name alone */ plain?: true; /** too long for one line here */ two?: true }
const PLACES: Record<string, Place> = {
  "recent-gigs": { x: 31, y: 17 }, tours: { x: 78, y: 22, to: ["recent-gigs"] }, "recent-visuals": { x: 69, y: 36, to: ["tours", "recent-gigs"] }, festivals: { x: 24, y: 35, to: ["recent-gigs"] },
  installations: { x: 71, y: 63.5, to: ["recent-visuals"] }, "music-videos": { x: 25, y: 64, two: true, to: ["festivals"] }, software: { x: 74, y: 81, to: ["installations"] }, "live-sets": { x: 23, y: 82, two: true, to: ["music-videos", "software"] },
  // names most people will know, beside what they are
  a7x: { x: 69, y: 11.5, plain: true, to: ["tours", "recent-gigs"] }, xx: { x: 90, y: 29, plain: true, to: ["tours"] }, meredith: { x: 21, y: 26, plain: true, to: ["festivals", "recent-gigs"] }, a326: { x: 16, y: 44, plain: true, to: ["festivals"] },
  nin: { x: 28, y: 73, plain: true, to: ["music-videos"] }, nike: { x: 86, y: 44, plain: true, to: ["recent-visuals"] }, hybrid: { x: 78, y: 72, plain: true, to: ["installations"] }, woven: { x: 72, y: 91, plain: true, to: ["software"] }, pitchffg: { x: 27, y: 92, plain: true, to: ["live-sets"] },
};
const JOINS = Object.entries(PLACES).flatMap(([id, p]) => (p.to ?? []).map((o) => [id, o])) as [string, string][];

/** Names for the first screen, where the maps' own would say too little. */
const CALLED: Record<string, string> = { a326: "a3 festival", hybrid: "hybrid 1.0", pitchffg: "pitch music & arts" };

/** What it grows on into, further down: the selected works, then every other work once, under what it is best known as. Those without a picture yet are names. */
const PARTS: [word: string, works: string][] = [
  ["selected", "xx a7x nin nike hybrid a326 organica woven"],
  ["tours", "murph threadtour nabii"],
  ["festivals", "meredith pitch26 ftc26 ravyn a3 topia ftc25"],
  ["music-videos", "odetari smoke"],
  ["installations", "mach1 chadstone forgotten atmos"],
  ["live-sets", "ryozenji syserror nu handclap cat live thread pitchffg"],
  ["generative-art", "cheahdx autumn"],
  ["software", "cuecue dream patchplot gobo nts"],
  ["teaching", "gum touchco"],
];
/** How tall a caption is, whatever the size of the screen. */
const SAYS = 54;
interface Laid { left: string; width: number; h: number; top: string }
/** Pictures two by two, a large one beside a small one and then the other way about, then the names. In hundredths of the width, and pixels where there is text. */
function lay(pics: PhoneWork[], names: PhoneWork[], turn: number) {
  let u = 21, px = 0; const at = (more = 0) => `calc(var(--u) * ${(u + more).toFixed(1)} + ${px}px)`, spots: Laid[] = [], lines: CSSProperties[] = [];
  for (let i = 0; i < pics.length; i += 2) {
    const flip = (i / 2 + turn) % 2 === 1, alone = i + 1 === pics.length, one = Math.max(1, Math.min(1.5, pics[i].shape)), w = alone ? 62 : 52, h = w / one, drop = i % 4 ? 5 : 12;
    spots.push({ left: flip ? `calc(100% - var(--u) * ${w + 4})` : "calc(var(--u) * 4)", width: w, h, top: at() }); let deep = h;
    if (!alone) { const two = Math.max(0.8, Math.min(1.4, pics[i + 1].shape)), small = 34 / two; spots.push({ left: flip ? "calc(var(--u) * 4)" : "calc(100% - var(--u) * 38)", width: 34, h: small, top: at(drop) }); deep = Math.max(h, small + drop); }
    u += deep + 12; px += SAYS;
  }
  names.forEach((_, i) => { lines.push({ left: `${(i + turn) % 2 ? 34 : 64}%`, top: at(i * 11) }); }); if (names.length) u += names.length * 11 + 3;
  return { spots, lines, height: at(4) };
}
/** The menu as it is at the top of every other page (site-header.tsx). */
const NAV = [["/map/", "map"], ["/cv/", "cv"], ["/info/", "about / contact"], ["/tools/", "my tools"]];
/** Pictures shown at once under a word. */
const FEW = 4;

/** Four pictures round a word: a large one beside a small one, and the other way about below. */
function round(works: PhoneWork[], W: number, H: number): CSSProperties[] {
  const top = 52, under = 54, mid = (top + H - 34) / 2, tall = mid - top - 46 - under;
  return works.map((w, i) => {
    const big = i === 0 || i === 3, left = i % 2 === 0, below = i > 1, shape = Math.max(big ? 1.05 : 0.85, Math.min(1.5, w.shape));
    const h = Math.min((W * (big ? 0.52 : 0.35)) / shape, tall - (big ? 0 : 26)), wide = h * shape, full = h + under;
    // the large ones keep to the outside, the small ones come in towards the word
    const y = below ? (big ? H - 34 - full : mid + 52) : big ? top : mid - 46 - full;
    return { left: left ? 14 : W - 14 - wide, top: y, width: wide, "--h": `${h}px` } as CSSProperties;
  });
}

function Shown({ w, what, style }: { w: PhoneWork; what: string; style?: CSSProperties }) {
  return (
    <WorkLink href={w.url} data-id={w.id} data-spot={w.id} className="look" style={style}>
      <span className="shot" data-clip={w.clip ?? undefined}><img src={w.pic!} srcSet={w.set} sizes="54vw" alt="" loading="lazy" decoding="async" /></span>
      <b>{w.name}</b><i>{what}</i>
    </WorkLink>
  );
}

/**
 * The slime mould as a whole page. The name in the middle of the first screen
 * with words round it; pressing one grows the screen again round that word, out
 * to pictures of what is under it. Further down it grows on through all of the
 * work, a kind at a time, as each stretch is reached.
 */
export function PhoneMould({ works, words, see, cut }: { works: PhoneWork[]; words: PhoneWord[]; see(w: PhoneWord | null): void; cut(w: PhoneWord | null): void }) {
  const screen = useRef<HTMLElement>(null), was = useRef(0);
  const [open, setOpen] = useState<{ word: PhoneWord; from: number } | null>(null), [size, setSize] = useState<[number, number] | null>(null);
  const get = (id: string) => works.find((w) => w.id === id)!;
  const shown = open ? open.word.works.map(get).filter((w) => w.pic) : [], many = shown.length;
  const few = open ? Array.from({ length: Math.min(FEW, many) }, (_, i) => shown[(open.from + i) % many]) : [], spots = open && size ? round(few, ...size) : [];

  // a word opens over the top, one screen of it, and closing it goes back to where it was pressed
  const press = (w: PhoneWord) => { const e = screen.current!; was.current = scrollY; setSize([e.offsetWidth, e.offsetHeight]); setOpen({ word: w, from: 0 }); cut(w); scrollTo(0, 0); };
  const back = () => { setOpen(null); cut(null); };
  const shut = !open; useEffect(() => { if (shut && was.current) { scrollTo(0, was.current); was.current = 0; } }, [shut]);
  return (
    <div className="land">
      <i className="screen" ref={screen} aria-hidden />
      <MouldPatch now={open ? `${open.word.id} ${open.from}` : "name"} joins={open ? [...few.map((w): [string, string] => [w.id, "under"])] : JOINS} below={!open} className="top">
        <nav aria-label="Main"><span aria-current="page">index</span>{NAV.map(([to, name]) => <Link key={to} href={to} data-spot={to}>{name}</Link>)}</nav>
        {open ? (
          <>
            <div className="under" data-spot="under" data-from="">
              <b>{open.word.name}</b>
              <p>
                <button type="button" onClick={back}>back</button>
                {many > FEW && <button type="button" onClick={() => setOpen({ word: open.word, from: (open.from + FEW) % many })}>more</button>}
                <button type="button" onClick={() => see(open.word)}>all {open.word.works.length}</button>
              </p>
            </div>
            {few.map((w, i) => <Shown key={w.id} w={w} what={`${w.what}, ${open.word.id === "recent-gigs" ? w.month : w.year}`} style={spots[i]} />)}
          </>
        ) : (
          <>
            <p className="me-name" data-spot="name" data-from="">{site.name.split(" ").map((n) => <span key={n}>{n}</span>)}</p>
            {Object.entries(PLACES).map(([id, p]) => {
              const style = { left: `${p.x}%`, top: `${p.y}%` }, word = words.find((w) => w.id === id);
              return word ? <button type="button" key={id} className={p.two ? "word two" : "word"} data-spot={id} style={style} onClick={() => press(word)}>{word.name}</button> : <WorkLink key={id} href={get(id).url} data-id={id} data-spot={id} className="plain" style={style}>{CALLED[id] ?? get(id).short}</WorkLink>;
            })}
          </>
        )}
      </MouldPatch>
      <div hidden={!!open}>
        {PARTS.map(([id, list], n) => {
          const word = words.find((w) => w.id === id)!, under = list.split(" ").map(get), pics = under.filter((w) => w.pic), names = under.filter((w) => !w.pic), { spots, lines, height } = lay(pics, names, n), last = n === PARTS.length - 1;
          return (
            <MouldPatch key={id} now={id} above below={!last} style={{ height: last ? `calc(${height} + var(--u) * 16)` : height }}>
              <button type="button" className="word" data-spot={id} data-from="" style={{ left: `${n % 2 ? 66 : 32}%`, top: "calc(var(--u) * 10)" }} onClick={() => see(word)}>{word.name}</button>
              {pics.map((w, i) => { const s = spots[i]; return <Shown key={w.id} w={w} what={`${w.what}, ${w.year}`} style={{ left: s.left, top: s.top, width: `calc(var(--u) * ${s.width})`, "--h": `calc(var(--u) * ${s.h.toFixed(1)})` } as CSSProperties} />; })}
              {names.map((w, i) => <WorkLink key={w.id} href={w.url} data-id={w.id} data-spot={w.id} className="plain" style={lines[i]}>{w.short}</WorkLink>)}
              {last && <button type="button" className="word" data-spot="everything" style={{ left: "50%", top: "calc(100% - var(--u) * 12)" }} onClick={() => see(null)}>all work</button>}
            </MouldPatch>
          );
        })}
      </div>
    </div>
  );
}
