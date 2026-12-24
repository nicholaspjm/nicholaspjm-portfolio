"use client";

import { useSyncExternalStore } from "react";

/** What there is a choice of, and which one is on to begin with. */
const choices = {
  /** the ring on the front page, and the one on the map */
  ring: ["this", "previous"],
  radial: ["this", "previous"],
  /** what is behind the names on the organic map */
  names: ["blocks", "grown", "solid"],
  world: ["both", "round", "globe"],
} as const;
export type Tried = keyof typeof choices;
const tried: Record<Tried, number> = { ring: 2, radial: 2, names: 1, world: 1 };
const listen = (f: () => void) => { window.addEventListener("tried", f); return () => window.removeEventListener("tried", f); };
/** Which one is on, counted from 1. */
export const useTried = (what: Tried) => { const first = begin[what]; return useSyncExternalStore(listen, () => tried[what], () => first); };
const begin = { ...tried };

/**
 * For choosing between them. It is only there on this machine: everywhere else
 * the first choice above is what people get. ?world=2 opens the second.
 */
export function TryBar({ what }: { what: Tried }) {
  const on = useTried(what), here = useSyncExternalStore(listen, () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname), () => false), names = choices[what];
  const choose = (n: number) => { tried[what] = n; dispatchEvent(new Event("tried")); };
  if (!here) return null;
  return (
    <p className="try-bar" ref={(e) => { const n = Number(new URLSearchParams(location.search).get(what)); if (e && n && n <= names.length && !e.dataset.read) { e.dataset.read = "1"; if (n !== on) choose(n); } }}>
      {what}
      {names.map((name, i) => (
        <button type="button" key={name} aria-pressed={on === i + 1} onClick={() => choose(i + 1)}>{name}</button>
      ))}
    </p>
  );
}
