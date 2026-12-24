"use client";

import { useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";

const show = (dark: boolean) => { if (dark) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme; };

/**
 * Light/dark toggle. Light is :root, dark is html[data-theme="dark"]. The map
 * starts dark and every other page light; each remembers what was chosen on it.
 * layout.tsx does the same before the first paint.
 */
export function DarkToggle() {
  const map = /\/map\/?$/.test(usePathname()), key = map ? "npjm-theme-map" : "npjm-theme";
  const [dark, setDark] = useState(false);

  useLayoutEffect(() => {
    const saved = localStorage.getItem(key), now = saved ? saved === "dark" : map;
    // the page was drawn without knowing what this browser has saved
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDark(now); show(now);
  }, [key, map]);

  const toggle = () => { setDark(!dark); show(!dark); localStorage.setItem(key, dark ? "light" : "dark"); };

  return (
    <button className="dark-toggle" onClick={toggle} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
      {dark ? "light" : "dark"}
    </button>
  );
}
