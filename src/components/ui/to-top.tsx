"use client";

import { useEffect, useState } from "react";

/**
 * "↑ top" beside the dark toggle. The menu scrolls away with the page and the
 * index runs to many screens on a phone, so once the reader is past the first
 * screen this gives the menu back in one tap. Hidden on wide screens by CSS.
 */
export function ToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!shown) return null;
  return (
    <button
      className="dark-toggle to-top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to the top and the menu"
    >
      ↑ top
    </button>
  );
}
