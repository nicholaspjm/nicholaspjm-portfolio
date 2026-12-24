"use client";

import { useEffect, useState } from "react";
import { arranged, type Arrangement } from "./engine";

const ways: { id: Arrangement; name: string }[] = [
  { id: "a", name: "1" },
  { id: "b", name: "2" },
  { id: "c", name: "3" },
];

/**
 * For choosing between three arrangements of the front page. It is only there
 * on the test copy and on this machine, and goes once one is chosen; so do
 * "arrange" in engine.ts and data-way in globals.css. ?v=b opens the second.
 */
export function TryBar() {
  const [on, setOn] = useState<Arrangement | null>(null);
  function choose(way: Arrangement) {
    arranged.now = way; setOn(way);
    const page = document.documentElement; page.dataset.way = way;
    // the second one is the map page's look: its typeface, its blue
    page.dataset.theme = way === "b" ? "dark" : "light";
    dispatchEvent(new Event("arrange"));
  }
  useEffect(() => {
    if (!/localhost|test/.test(location.hostname)) return;
    const asked = new URLSearchParams(location.search).get("v"), way = ways.find((w) => w.id === asked)?.id ?? arranged.now;
    const t = setTimeout(() => choose(way));
    return () => { clearTimeout(t); delete document.documentElement.dataset.way; };
  }, []);
  if (!on) return null;
  return (
    <p className="try-bar">
      layout
      {ways.map((w) => (
        <button type="button" key={w.id} aria-pressed={w.id === on} onClick={() => choose(w.id)}>{w.name}</button>
      ))}
    </p>
  );
}
