"use client";

import { useSyncExternalStore } from "react";

/** Which of a few ways something is being drawn: the ring, the world. */
const tried = { ring: 1, world: 1 };
type Tried = keyof typeof tried;
const listen = (f: () => void) => { window.addEventListener("tried", f); return () => window.removeEventListener("tried", f); };
export const useTried = (what: Tried) => useSyncExternalStore(listen, () => tried[what], () => 1);

/**
 * For choosing between them. It is only there on the test copy and on this
 * machine, and goes once one is chosen. ?ring=2 or ?world=2 opens the second.
 */
export function TryBar({ what, of }: { what: Tried; of: number }) {
  const on = useTried(what), here = useSyncExternalStore(listen, () => /localhost|test/.test(location.hostname), () => false);
  const choose = (n: number) => { tried[what] = n; dispatchEvent(new Event("tried")); };
  if (!here) return null;
  return (
    <p className="try-bar" ref={(e) => { const n = Number(new URLSearchParams(location.search).get(what)); if (e && n && n <= of && !e.dataset.read) { e.dataset.read = "1"; if (n !== on) choose(n); } }}>
      {what}
      {Array.from({ length: of }, (_, i) => (
        <button type="button" key={i} aria-pressed={on === i + 1} onClick={() => choose(i + 1)}>{i + 1}</button>
      ))}
    </p>
  );
}
