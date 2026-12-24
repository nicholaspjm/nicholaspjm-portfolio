"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import { films, type PhoneShelf, type PhoneWork } from "./phone-index";
import { WorkLink } from "./work-link";

const ROW = 25;

/** One kind of work: a picture at its own shape, and under it the names, each with a line to its place in the stack. */
function Part({ shelf }: { shelf: PhoneShelf }) {
  const [on, setOn] = useState(() => shelf.works.findIndex((x) => x.pic)), names = useRef<HTMLDivElement>(null), [size, setSize] = useState<{ w: number; x: number; tall: number; ends: number[] } | null>(null), w = shelf.works[on] as PhoneWork | undefined;
  useEffect(() => {
    const e = names.current!, look = () => { if (e.clientWidth) setSize({ w: e.clientWidth, x: e.querySelector<HTMLElement>(".part-slit")!.offsetLeft, tall: e.parentElement!.querySelector<HTMLElement>(".part-pic")?.offsetHeight ?? 0, ends: [...e.querySelectorAll<HTMLElement>(".part-name")].map((n) => n.offsetLeft + n.offsetWidth) }); };
    const seen = new ResizeObserver(look); seen.observe(e); document.fonts?.ready.then(look); return () => seen.disconnect();
  }, []);
  // one with no picture has nothing to open, so it goes straight to its page
  const shape = w?.shape ?? 1;
  return (
    <section>
      <h2>{shelf.title}</h2>
      {w && <>
      <p className="said"><WorkLink href={w.url} data-id={w.id}>{w.name}</WorkLink><i>{w.about}</i></p>
      <div className="part-pic">
        <WorkLink key={w.id} href={w.url} data-id={w.id} tabIndex={-1} aria-hidden style={{ aspectRatio: shape, width: `min(100%, calc(var(--stage) * ${shape}))`, backgroundImage: w.strip ? `url("${w.strip}")` : undefined }} data-clip={w.clip ?? undefined}>
          <img src={w.pic!} srcSet={w.set} sizes="100vw" alt="" loading="lazy" decoding="async" />
        </WorkLink>
      </div>
      </>}
      <div className={w ? "part-rows" : "part-rows alone"} ref={names}>
        {size && (
          <svg aria-hidden>
            {shelf.works.map((x, i) => {
              const y = (i + 0.5) * ROW, a = size.ends[i] + 6, g = size.x - 12;
              if (i !== on) return <path key={x.id} d={`M${a},${y}H${size.x - 4}`} />;
              // up beside the stack, and across to the picture if that is narrower
              const to = Math.max(g, size.w - Math.min(size.w + 14, size.tall * shape) + 12);
              return <path key={x.id} className="on" d={`M${a},${y}H${g - 9}Q${g},${y} ${g},${y - 9}V-4C${g},-18 ${to},-16 ${to},-30`} />;
            })}
          </svg>
        )}
        {shelf.works.map((x, i) => (
          <WorkLink key={x.id} href={x.url} data-id={x.id} className={i === on ? "on" : undefined} onClick={(e) => { if (x.pic && i !== on && e.detail) { e.preventDefault(); setOn(i); } }}>
            <span className="part-name">{x.short}</span><span className="part-slit" style={x.strip ? { backgroundImage: `url("${x.strip}")` } : undefined} />
          </WorkLink>
        ))}
      </div>
    </section>
  );
}

/** The same figure, a kind of work at a time, with room for the pictures. */
export function PhoneParts({ shelves }: { shelves: PhoneShelf[] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => films(root.current!), []);
  return <div className="as-parts" ref={root}>{shelves.map((s) => <Part key={s.short} shelf={s} />)}</div>;
}
