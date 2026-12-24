"use client";

import { useSyncExternalStore } from "react";

/** What there is a choice of, and which one is on to begin with. */
const choices = {
  /** the ring on the front page, and the one on the map */
  ring: ["this", "previous"],
  radial: ["this", "previous"],
  /** what is behind the names on the organic map */
  names: ["blocks", "grown", "solid"],
  /** v2: pictures open beside the names pointed at, and the rest step aside */
  organic: ["v1", "v2"],
  world: ["both", "round", "globe"],
} as const;
export type Tried = keyof typeof choices;
const tried: Record<Tried, number> = { ring: 2, radial: 2, names: 1, organic: 2, world: 1 };
const listen = (f: () => void) => { window.addEventListener("tried", f); return () => window.removeEventListener("tried", f); };
/** Which one is on, counted from 1. */
export const useTried = (what: Tried) => { const first = begin[what]; return useSyncExternalStore(listen, () => tried[what], () => first); };
const begin = { ...tried };

/** On this machine, and on the site itself for as long as it is open from an address with ?try in it. */
let trying: boolean | null = null;
const shown = () => (trying ??= /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || new URLSearchParams(location.search).has("try"));

/**
 * For choosing between them. Everyone else gets what is on to begin with.
 * ?world=2 opens the second.
 */
export function TryBar({ what }: { what: Tried }) {
  const on = useTried(what), here = useSyncExternalStore(listen, shown, () => false), names = choices[what];
  const choose = (n: number) => { tried[what] = n; dispatchEvent(new Event("tried")); };
  if (!here) return null;
  return (
    <p className="try-bar" data-what={what} ref={(e) => { const n = Number(new URLSearchParams(location.search).get(what)); if (e && n && n <= names.length && !e.dataset.read) { e.dataset.read = "1"; if (n !== on) choose(n); } }}>
      {what}
      {names.map((name, i) => (
        <button type="button" key={name} aria-pressed={on === i + 1} onClick={() => choose(i + 1)}>{name}</button>
      ))}
    </p>
  );
}
