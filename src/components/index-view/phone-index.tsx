"use client";

import Link from "next/link";
import { useMemo } from "react";
import { PhoneFall } from "./phone-fall";
import { PhoneGif } from "./phone-gif";
import { PhoneWords } from "./phone-words";
import { PhoneZoom } from "./phone-zoom";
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

/** The front page on a phone, which is a page of its own: one thing to touch, and nothing else. Four to choose from for now. */
export function PhoneIndex({ shelves }: { shelves: PhoneShelf[] }) {
  const way = useTried("phone"), Way = [PhoneWords, PhoneZoom, PhoneFall, PhoneGif][way - 1], works = useMemo(() => shelves.flatMap((s) => s.works), [shelves]);
  return (
    <div className="list" data-list>
      <Way works={works} />
      <TryBar what="phone" />
    </div>
  );
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Which one it is, and the way to all of them. */
export function Said({ w }: { w?: PhoneWork }) {
  return <p className="said">{w && <WorkLink href={w.url} data-id={w.id}>{w.name}</WorkLink>}<Link href="/work/" className="all">all</Link></p>;
}

/** Pictures by their number, fetched once and kept. */
export function shots(works: PhoneWork[]) {
  const kept = new Map<number, Promise<HTMLImageElement>>();
  return (i: number) => { const n = ((i % works.length) + works.length) % works.length; let p = kept.get(n); if (!p) { const im = new Image(); im.src = works[n].pic!; p = im.decode().then(() => im); kept.set(n, p); } return p; };
}
