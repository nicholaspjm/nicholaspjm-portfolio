"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";
import { playYt } from "@/lib/yt";
import type { Tutorial } from "@/content/tutorials";

/** A row of videos that play without sound while they are in the middle of the
 *  window, and are taken away again when they leave it, so only one row or so
 *  is ever loaded. */
export function Videos({ list }: { list: Tutorial[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const on = new Map<Element, () => void>(), wait = new Map<Element, ReturnType<typeof setTimeout>>();
    const see = new IntersectionObserver((all) => all.forEach(({ target: t, isIntersecting }) => {
      clearTimeout(wait.get(t));
      if (!isIntersecting) { on.get(t)?.(); on.delete(t); }
      else if (!on.has(t)) wait.set(t, setTimeout(() => on.set(t, playYt(t as HTMLElement, (t as HTMLElement).dataset.video!, 4)), 350)); // not for a row that is only passing
    }), { rootMargin: "-22% 0px -22% 0px" });
    box.current!.querySelectorAll("[data-video]").forEach((e) => see.observe(e));
    return () => { see.disconnect(); wait.forEach(clearTimeout); on.forEach((stop) => stop()); };
  }, []);
  return (
    <div className="vids" ref={box}>
      {list.map((v) => (
        <a key={v.id} className="vid-cell" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
          <span className="frame" data-video={v.id}>
            <img src={asset(`/images/tutorials/${v.id}.webp`)} alt="" width={640} height={360} loading="lazy" />
          </span>
          <b>{v.title}</b>
          <span className="len">{v.length}</span>
        </a>
      ))}
    </div>
  );
}
